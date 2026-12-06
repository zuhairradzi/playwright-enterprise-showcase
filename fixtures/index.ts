/**
 * WHY fixtures: specs ask for what they need (`{ loginPage, cartPage }`) and
 * Playwright builds it fresh for every test. Specs never call `new`, so
 * construction changes in one place, and no state leaks between tests,
 * which is what makes parallel runs safe.
 *
 * UI specs import `test` and `expect` from here, never from '@playwright/test'
 * (ESLint enforces this).
 */
import { test as base } from '@playwright/test';
import { HeaderComponent } from '../pages/components/header.component';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { InventoryPage } from '../pages/inventory.page';
import { LoginPage } from '../pages/login.page';

interface UiFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  header: HeaderComponent;
  /** Runs automatically: attaches the browser console to the report when a test fails. */
  consoleLogOnFailure: void;
}

export const test = base.extend<UiFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },

  // Screenshot, video and trace come from playwright.config.ts. The console log
  // is the missing piece: JavaScript errors in the app often explain a UI failure.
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
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
