/**
 * WHY: the single place that decides HOW tests run (browsers, retries,
 * evidence, reports). Tests only decide WHAT to check.
 */
import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import { env } from './config/env';

const isCI = !!process.env.CI;

const reporters: ReporterDescription[] = [
  ['list'],
  ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ['allure-playwright', { resultsDir: 'allure-results', environmentInfo: { ENV: env.ENV } }],
];
if (isCI) reporters.push(['github']); // failures show up as PR annotations

const browserIgnore = /[\\/]tests[\\/]api[\\/]/;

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
    // Browser projects run everything except the pure API tests.
    {
      name: 'chromium',
      testIgnore: browserIgnore,
      use: { ...devices['Desktop Chrome'], baseURL: env.UI_BASE_URL },
    },
    {
      name: 'firefox',
      testIgnore: browserIgnore,
      use: { ...devices['Desktop Firefox'], baseURL: env.UI_BASE_URL },
    },
    {
      name: 'webkit',
      testIgnore: browserIgnore,
      use: { ...devices['Desktop Safari'], baseURL: env.UI_BASE_URL },
    },
  ],
});
