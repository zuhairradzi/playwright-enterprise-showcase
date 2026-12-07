/**
 * WHY: the product list is where most journeys start. Products are found by
 * their visible name, the way a user finds them, not by position or CSS class.
 * Like every page object: actions and locators only, no assertions.
 */
import type { Locator, Page } from '@playwright/test';
import { step } from '../utils/step';

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
  }

  @step
  async open(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  /** The product card for one product, found by its visible name. */
  item(name: string): Locator {
    return this.items.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }

  /** The price shown on a product card, e.g. "$29.99". */
  itemPrice(name: string): Locator {
    return this.item(name).getByTestId('inventory-item-price');
  }

  @step
  async addToCart(name: string): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  @step
  async removeFromCart(name: string): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Remove' }).click();
  }
}
