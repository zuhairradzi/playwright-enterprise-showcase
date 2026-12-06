/**
 * WHY: the cart is the hand-off between browsing and checkout. Tests read its
 * items through locators and decide for themselves what is correct.
 */
import type { Locator, Page } from '@playwright/test';
import type { ProductName } from '../data/products';

export class CartPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
  }

  async open(): Promise<void> {
    await this.page.goto('/cart.html');
  }

  item(name: ProductName): Locator {
    return this.items.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
