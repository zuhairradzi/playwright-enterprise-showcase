/**
 * Starts already logged in (storageState from the setup project), so each
 * test goes straight to the feature it is about.
 */
import { product } from '../../data/products';
import { expect, test } from '../../fixtures';

test.describe('Cart', { tag: ['@ui', '@regression'] }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.open();
  });

  test(
    'adding a product updates the cart badge',
    { tag: '@smoke' },
    async ({ inventoryPage, header }) => {
      await inventoryPage.addToCart(product('backpack').name);

      await expect(header.cartBadge).toHaveText('1');
    },
  );

  test('cart lists every product that was added', async ({ inventoryPage, header, cartPage }) => {
    await inventoryPage.addToCart(product('backpack').name);
    await inventoryPage.addToCart(product('bikeLight').name);
    await header.openCart();

    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.item(product('backpack').name)).toBeVisible();
    await expect(cartPage.item(product('bikeLight').name)).toBeVisible();
  });

  test('removing the only product clears the cart badge', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(product('backpack').name);
    await inventoryPage.removeFromCart(product('backpack').name);

    await expect(header.cartBadge).toBeHidden();
  });
});
