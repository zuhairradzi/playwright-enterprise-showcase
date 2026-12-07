/**
 * The root of every fixture file (evidence -> ui / hybrid, api, BDD steps).
 *
 * WHY labels are automatic: every test gets its Allure epic / feature / story /
 * severity from things it already has (its project, describe and tags), so no
 * test can forget them and the Allure "Behaviors" tree is always complete:
 *   epic     = the system under test, from the Playwright project
 *   feature  = the outer describe (or Gherkin Feature)
 *   story    = the inner describe (or Scenario Outline), else the test title
 *   severity = critical for @smoke, normal for everything else
 *
 * Also home of the retry analyzer (flaky-test policy), so it covers every test.
 *
 * WHY 'playwright-bdd' as the base: it is @playwright/test plus a few lazy BDD
 * fixtures, so plain specs and Gherkin steps share this one fixture tree.
 */
import * as allure from 'allure-js-commons';
import { test as base } from 'playwright-bdd';
import { checkRetryAllowed, recordFailure } from './retry-analyzer';

const EPIC_BY_PROJECT: Record<string, string> = {
  setup: 'Sauce Demo shop (UI)',
  chromium: 'Sauce Demo shop (UI)',
  firefox: 'Sauce Demo shop (UI)',
  webkit: 'Sauce Demo shop (UI)',
  'bdd-ui': 'Sauce Demo shop (UI)',
  api: 'Restful Booker (API)',
  'bdd-api': 'Restful Booker (API)',
  hybrid: 'Hotel platform (UI + API)',
};

/** "Cart @ui @regression" -> "Cart" */
const withoutTags = (title: string): string => title.replace(/\s@\S+/g, '').trim();

export const test = base.extend<{ allureLabels: void; retryAnalyzer: void }>({
  // Flaky-test policy: CI retries only infrastructure failures (see retry-analyzer.ts).
  retryAnalyzer: [
    // eslint-disable-next-line no-empty-pattern -- Playwright needs the {} even with no dependencies
    async ({}, use, testInfo) => {
      checkRetryAllowed(testInfo);
      await use();
      recordFailure(testInfo);
    },
    { auto: true },
  ],

  allureLabels: [
    // eslint-disable-next-line no-empty-pattern -- Playwright needs the {} even with no dependencies
    async ({}, use, testInfo) => {
      // titlePath = [file, ...describes, test title]
      const describes = testInfo.titlePath.slice(1, -1).map(withoutTags);
      await allure.epic(EPIC_BY_PROJECT[testInfo.project.name] ?? testInfo.project.name);
      await allure.feature(describes[0] ?? 'General');
      await allure.story(describes[1] ?? withoutTags(testInfo.title));
      await allure.severity(
        testInfo.tags.includes('@smoke') ? allure.Severity.CRITICAL : allure.Severity.NORMAL,
      );
      await use();
    },
    { auto: true }, // runs for every test without being asked for
  ],
});
