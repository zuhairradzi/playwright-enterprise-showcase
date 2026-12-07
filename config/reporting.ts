/**
 * WHY a reporting config: different readers need different reports.
 *   console summary -> the person running the tests, right now
 *   HTML            -> the tester debugging a failure (steps, trace, screenshots)
 *   Allure          -> the team and managers: epics, severity, trends, categories
 *   JUnit XML       -> CI servers, which turn it into annotations and test tabs
 * All of them read the same results, so every report tells the same story.
 */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import os from 'node:os';
import type { ReporterDescription } from '@playwright/test';
import { env } from './env';

const isCI = !!process.env.CI;

function gitCommit(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'unknown';
  }
}

function playwrightVersion(): string {
  const pkg = readFileSync('node_modules/@playwright/test/package.json', 'utf8');
  return (JSON.parse(pkg) as { version: string }).version;
}

/** Shown on the Allure overview page: which run is this report about? */
const environmentInfo = {
  ENV: env.ENV,
  UI_BASE_URL: env.UI_BASE_URL,
  API_BASE_URL: env.API_BASE_URL,
  HYBRID_BASE_URL: env.HYBRID_BASE_URL,
  Runner: isCI ? 'CI' : 'local',
  Commit: gitCommit(),
  Node: process.version,
  Playwright: playwrightVersion(),
  OS: `${os.type()} ${os.release()}`,
};

export const reporters: ReporterDescription[] = [
  [isCI ? 'dot' : 'list'], // live progress
  ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ['junit', { outputFile: 'reports/junit.xml' }],
  // Allure categories and the report layout live in allurerc.mjs (read by the Allure 3 CLI).
  ['allure-playwright', { resultsDir: 'allure-results', environmentInfo }],
  ['./reporters/summary.reporter.ts'], // short summary at the end
];
if (isCI) {
  reporters.push(['github']); // failures show up as annotations on the PR and the run
  // The mergeable raw form: the nightly run merges its 3 shards into one HTML report.
  reporters.push(['blob', { outputDir: 'blob-report' }]);
}
