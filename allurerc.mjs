// WHY: settings for the Allure 3 report itself (`npm run report:allure`).
// The test side (labels, steps, attachments, environment) lives in config/reporting.ts
// and fixtures/base.fixtures.ts.
// A plain object: importing from 'allure' would start its CLI.

/** @type {import('allure').AllureConfig} */
export default {
  name: 'Playwright Enterprise Showcase',
  output: './allure-report',
  // History (trends, flaky and new-failure detection) lives in one file. Locally it
  // grows with each report; the nightly CI restores it from the published report.
  historyPath: './allure-history/history.jsonl',

  // Failures are sorted into these categories (first match wins), so a reader
  // sees at once "the site was down" vs "the setup is wrong" vs "a possible bug".
  categories: [
    { name: 'Infrastructure: gateway errors (502/503/504)', messageRegex: 'returned 50[234]' },
    {
      name: 'Setup: missing secret, config or test data',
      messageRegex: 'Missing secret|Invalid test configuration|Invalid test data',
    },
    { name: 'API contract broken (status or schema)', messageRegex: 'ApiContractError' },
    // Only whole-test timeouts: every failed expect() also prints "Timeout: 5000ms".
    { name: 'Test timeouts', messageRegex: /Test timeout of \d+ms exceeded/ },
    { name: 'Assertion failed: possible product bug', matchedStatuses: ['failed'] },
    { name: 'Test code error', matchedStatuses: ['broken'] },
  ],

  plugins: {
    awesome: {
      // Open on the Behaviors tree: epic -> feature -> story, from the labels each test gets.
      options: {
        reportName: 'Playwright Enterprise Showcase',
        groupBy: ['epic', 'feature', 'story'],
      },
    },
  },
};
