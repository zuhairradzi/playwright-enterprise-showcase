/**
 * Evidence every browser test gets for free. Screenshot, video and trace come
 * from playwright.config.ts; the browser console is the missing piece, because
 * JavaScript errors in the app often explain a UI failure.
 * UI and hybrid fixtures both build on this file.
 *
 * WHY 'playwright-bdd' as the base: it is @playwright/test plus a few lazy BDD
 * fixtures. Rooting every fixture here lets plain specs AND Gherkin steps share
 * one fixture tree: one framework, two ways to write a test.
 */
import { test as base } from 'playwright-bdd';

export const test = base.extend<{ consoleLogOnFailure: void }>({
  consoleLogOnFailure: [
    async ({ page }, use, testInfo) => {
      const lines: string[] = [];
      page.on('console', (message) => lines.push(`[${message.type()}] ${message.text()}`));
      page.on('pageerror', (error) => lines.push(`[pageerror] ${error.message}`));

      await use();

      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('browser-console.log', {
          body: lines.length ? lines.join('\n') : '(no console output)',
          contentType: 'text/plain',
        });
      }
    },
    { auto: true }, // runs for every test without being asked for
  ],
});
