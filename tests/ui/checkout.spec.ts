/**
 * Each test builds its own cart in beforeEach, so tests never depend on each
 * other or on run order, and they can run in parallel.
 */
import { customerFactory } from '../../data/factories/customer.factory';
import { product } from '../../data/products';
import { expect, test } from '../../fixtures';

test.describe('Checkout', { tag: ['@ui', '@regression'] }, () => {
  test.beforeEach(async ({ inventoryPage, header, cartPage }) => {
    await inventoryPage.open();
    await inventoryPage.addToCart(product('backpack').name);
    await header.openCart();
    await cartPage.checkout();
  });

  test(
    'customer completes an order for one product',
    { tag: '@smoke' },
    async ({ checkoutPage, cartPage }) => {
      await checkoutPage.fillCustomerInfo(customerFactory.build());

      // The overview reuses the cart's item list, so the cart page locators apply.
      await expect(cartPage.item(product('backpack').name)).toBeVisible();
      await expect(checkoutPage.total).toContainText('Total: $');

      await checkoutPage.finish();

      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    },
  );

  test('checkout asks for the postal code when it is missing', async ({ checkoutPage }) => {
    await checkoutPage.fillCustomerInfo(customerFactory.build({ postalCode: '' }));

    await expect(checkoutPage.errorMessage).toHaveText('Error: Postal Code is required');
  });
});
