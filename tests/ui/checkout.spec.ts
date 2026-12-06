/**
 * Each test builds its own cart in beforeEach, so tests never depend on each
 * other or on run order, and they can run in parallel.
 */
import { buildCustomer } from '../../data/builders/customer.builder';
import { products } from '../../data/products';
import { expect, test } from '../../fixtures';

test.describe('Checkout', { tag: ['@ui', '@regression'] }, () => {
  test.beforeEach(async ({ inventoryPage, header, cartPage }) => {
    await inventoryPage.open();
    await inventoryPage.addToCart(products.backpack);
    await header.openCart();
    await cartPage.checkout();
  });

  test(
    'customer completes an order for one product',
    { tag: '@smoke' },
    async ({ checkoutPage, cartPage }) => {
      await checkoutPage.fillCustomerInfo(buildCustomer());

      // The overview reuses the cart's item list, so the cart page locators apply.
      await expect(cartPage.item(products.backpack)).toBeVisible();
      await expect(checkoutPage.total).toContainText('Total: $');

      await checkoutPage.finish();

      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    },
  );

  test('checkout asks for the postal code when it is missing', async ({ checkoutPage }) => {
    await checkoutPage.fillCustomerInfo(buildCustomer({ postalCode: '' }));

    await expect(checkoutPage.errorMessage).toHaveText('Error: Postal Code is required');
  });
});
