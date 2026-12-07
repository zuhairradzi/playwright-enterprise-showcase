/** Cart steps: the same inventory, header and cart page objects as tests/ui/cart.spec.ts. */
import { createBdd } from 'playwright-bdd';
import { product } from '../../../data/products';
import { expect, test } from '../../../fixtures/ui.fixtures';

const { When, Then } = createBdd(test);

/** "backpack, bikeLight" -> the product names from test-data/products.csv. */
function productNames(keys: string): string[] {
  return keys.split(',').map((key) => product(key.trim()).name);
}

When('I add {string} to the cart', async ({ inventoryPage }, keys: string) => {
  for (const name of productNames(keys)) await inventoryPage.addToCart(name);
});

When('I remove {string} from the cart', async ({ inventoryPage }, keys: string) => {
  for (const name of productNames(keys)) await inventoryPage.removeFromCart(name);
});

When('I open the cart', async ({ header }) => {
  await header.openCart();
});

Then('the cart badge shows {string}', async ({ header }, count: string) => {
  await expect(header.cartBadge).toHaveText(count);
});

Then('the cart badge is not shown', async ({ header }) => {
  await expect(header.cartBadge).toBeHidden();
});

Then('the cart lists {string}', async ({ cartPage }, keys: string) => {
  const names = productNames(keys);
  await expect(cartPage.items).toHaveCount(names.length);
  for (const name of names) await expect(cartPage.item(name)).toBeVisible();
});
