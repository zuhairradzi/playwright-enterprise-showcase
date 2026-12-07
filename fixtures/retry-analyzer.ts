/**
 * FLAKY-TEST POLICY in code: the Playwright version of TestNG's RetryAnalyzer.
 *
 * CI allows one retry (playwright.config.ts), but the retry is only USED when the
 * first attempt failed because of infrastructure: the network, a gateway, a site
 * that did not answer. A failed assertion or a bug in the test is NEVER retried.
 * WHY: retrying a real failure until it passes turns a bug into a green "flaky"
 * mark that nobody investigates. Infrastructure blips are not our bugs; real
 * failures must stay red.
 *
 * How: when an attempt fails, its error is classified and saved to a small file.
 * The retry attempt (a fresh worker) reads that verdict first and stops at once,
 * with a clear message, if the first failure was not infrastructure.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { TestInfo } from '@playwright/test';

/** Errors that mean "the environment failed", not "the product or test failed". */
const INFRASTRUCTURE_ERRORS = [
  /net::ERR_/, // the browser could not reach the site
  /ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|socket hang up/, // Node's HTTP client
  /returned 50[234]/, // gateway errors still failing after the API client's own 3 attempts
  /page\.goto: Timeout/, // the site did not load at all
];

interface Verdict {
  infrastructure: boolean;
  error: string;
}

// test-results/ is emptied at the start of every run, so verdicts never leak between runs.
const VERDICT_DIR = path.join('test-results', '.retry-verdicts');
const verdictFile = (testInfo: TestInfo): string =>
  path.join(VERDICT_DIR, `${testInfo.testId}.json`);

// eslint-disable-next-line no-control-regex -- strips terminal colour codes
const plain = (text: string): string => text.replace(/\u001b\[[0-9;]*m/g, '');

export function isInfrastructureFailure(message: string): boolean {
  return INFRASTRUCTURE_ERRORS.some((pattern) => pattern.test(message));
}

/** Before a retry: refuse it unless the previous attempt failed on infrastructure. */
export function checkRetryAllowed(testInfo: TestInfo): void {
  if (testInfo.retry === 0 || !existsSync(verdictFile(testInfo))) return;
  const verdict = JSON.parse(readFileSync(verdictFile(testInfo), 'utf8')) as Verdict;
  if (!verdict.infrastructure) {
    throw new Error(
      'Retry refused by the flaky-test policy: the first attempt failed because of the ' +
        `product or the test, not infrastructure.\nFirst failure: ${verdict.error}`,
    );
  }
  testInfo.annotations.push({ type: 'infrastructure retry', description: verdict.error });
}

/** After an attempt: if it failed, save whether the cause was infrastructure. */
export function recordFailure(testInfo: TestInfo): void {
  if (testInfo.status === testInfo.expectedStatus) return;
  const message = plain(testInfo.errors.map((error) => error.message ?? '').join('\n'));
  const verdict: Verdict = {
    infrastructure: isInfrastructureFailure(message),
    error: message.split('\n')[0] ?? '',
  };
  mkdirSync(VERDICT_DIR, { recursive: true });
  writeFileSync(verdictFile(testInfo), JSON.stringify(verdict));
}
