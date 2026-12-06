/**
 * Starts already logged in (storageState from the setup project), so each
 * test goes straight to the feature it is about.
 */
import { products } from '../../data/products';
import { expect, test } from '../../fixtures';

test.describe('Cart', { tag: ['@ui', '@regression'] }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.open();
  });

  test(
    'adding a product updates the cart badge',
    { tag: '@smoke' },
    async ({ inventoryPage, header }) => {
      await inventoryPage.addToCart(products.backpack);

      await expect(header.cartBadge).toHaveText('1');
    },
  );

  test('cart lists every product that was added', async ({ inventoryPage, header, cartPage }) => {
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.addToCart(products.bikeLight);
    await header.openCart();

    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.item(products.backpack)).toBeVisible();
    await expect(cartPage.item(products.bikeLight)).toBeVisible();
  });

  test('removing the only product clears the cart badge', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.removeFromCart(products.backpack);

    await expect(header.cartBadge).toBeHidden();
  });
});
