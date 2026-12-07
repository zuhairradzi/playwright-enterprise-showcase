/**
 * WHY: the single place that decides HOW tests run (browsers, retries,
 * evidence, reports). Tests only decide WHAT to check.
 */
import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';
import { env } from './config/env';
import { STANDARD_USER_STATE } from './config/paths';

const isCI = !!process.env.CI;

const reporters: ReporterDescription[] = [
  ['list'],
  ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ['allure-playwright', { resultsDir: 'allure-results', environmentInfo: { ENV: env.ENV } }],
];
if (isCI) reporters.push(['github']); // failures show up as PR annotations

// UI tests start already logged in: they load the session saved by the setup project.
function uiProject(name: string, device: string) {
  return {
    name,
    testDir: './tests/ui',
    dependencies: ['setup'],
    use: { ...devices[device], baseURL: env.UI_BASE_URL, storageState: STANDARD_USER_STATE },
  };
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true, // every test must be independent, so any order and any worker is safe
  forbidOnly: isCI, // a forgotten test.only must never silently shrink the CI run
  // Retries only on CI, where shared runners and public sites cause infrastructure blips.
  // Locally a failure should fail at once so you see it.
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: reporters,

  use: {
    // Evidence on failure: screenshot + video always; trace on CI's first retry
    // (keeps CI fast) and on any local failure (no retries locally).
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    testIdAttribute: 'data-test', // Sauce Demo marks elements with data-test="..."
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: env.API_BASE_URL },
    },
    // Logs in once and saves the session; browser projects depend on it.
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: env.UI_BASE_URL },
    },
    uiProject('chromium', 'Desktop Chrome'),
    uiProject('firefox', 'Desktop Firefox'),
    uiProject('webkit', 'Desktop Safari'),
    // UI + API on the same system. One browser is enough: these tests check
    // that the layers agree, not how browsers render. They log in via the API.
    {
      name: 'hybrid',
      testDir: './tests/hybrid',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: env.HYBRID_BASE_URL,
        testIdAttribute: 'data-testid', // this site uses data-testid, Sauce Demo uses data-test
      },
    },
    // BDD: Gherkin features turned into ordinary Playwright tests by `bddgen`
    // (into .features-gen/). Same fixtures, page objects, clients, reporters and
    // evidence settings as the plain specs: only the way the test is written differs.
    {
      ...defineBddProject({
        name: 'bdd-ui',
        features: 'features/ui/*.feature',
        steps: ['features/steps/ui/*.ts', 'fixtures/ui.fixtures.ts'],
        featuresRoot: 'features',
      }),
      // No saved session: the features log in themselves, in a readable Background step.
      use: { ...devices['Desktop Chrome'], baseURL: env.UI_BASE_URL },
    },
    {
      ...defineBddProject({
        name: 'bdd-api',
        features: 'features/api/*.feature',
        steps: 'features/steps/api/*.ts',
        featuresRoot: 'features',
      }),
      use: { baseURL: env.API_BASE_URL },
    },
  ],
});
