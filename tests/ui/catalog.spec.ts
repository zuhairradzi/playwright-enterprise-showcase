/**
 * DATA-DRIVEN: one test per row in test-data/products.csv.
 * The CSV is the expected catalogue; the test checks the shop matches it.
 * With ENV=staging the smaller test-data/env/staging/products.csv is used instead.
 */
import { formatPrice, productCatalog } from '../../data/products';
import { expect, test } from '../../fixtures';

test.describe('Product catalogue', { tag: ['@ui', '@regression', '@data'] }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.open();
  });

  for (const { name, price } of productCatalog) {
    test(`"${name}" is listed at ${formatPrice(price)}`, async ({ inventoryPage }) => {
      await expect(inventoryPage.item(name)).toBeVisible();
      await expect(inventoryPage.itemPrice(name)).toHaveText(formatPrice(price));
    });
  }
});
