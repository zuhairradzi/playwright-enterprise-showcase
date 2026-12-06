/**
 * WHY: the product list is where most journeys start. Products are found by
 * their visible name, the way a user finds them, not by position or CSS class.
 * Like every page object: actions and locators only, no assertions.
 */
import type { Locator, Page } from '@playwright/test';
import type { ProductName } from '../data/products';

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
  }

  async open(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  /** The product card for one product, found by its visible name. */
  item(name: ProductName): Locator {
    return this.items.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }

  async addToCart(name: ProductName): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(name: ProductName): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Remove' }).click();
  }
}
