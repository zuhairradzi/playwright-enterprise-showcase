/**
 * WHY fixtures: specs ask for what they need (`{ loginPage, cartPage }`) and
 * Playwright builds it fresh for every test. Specs never call `new`, so
 * construction changes in one place, and no state leaks between tests,
 * which is what makes parallel runs safe.
 *
 * Sauce Demo UI specs import `test` and `expect` from here, never from
 * '@playwright/test' (ESLint enforces this).
 */
import { HeaderComponent } from '../pages/components/header.component';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { InventoryPage } from '../pages/inventory.page';
import { LoginPage } from '../pages/login.page';
import { test as withEvidence } from './evidence.fixtures';

interface UiFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  header: HeaderComponent;
}

export const test = withEvidence.extend<UiFixtures>({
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
});

export { expect } from '@playwright/test';
