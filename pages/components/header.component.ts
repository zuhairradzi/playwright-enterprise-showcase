/**
 * WHY a component: the header (cart icon, menu, logout) appears on every page
 * after login. Modelling it once avoids copying the same locators into each
 * page object.
 */
import type { Locator, Page } from '@playwright/test';
import { step } from '../../utils/step';

export class HeaderComponent {
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
  }

  @step
  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  @step
  async logout(): Promise<void> {
    await this.menuButton.click();
    await this.logoutLink.click();
  }
}
