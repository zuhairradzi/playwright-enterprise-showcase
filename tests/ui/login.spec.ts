/**
 * The ONLY spec that drives the login screen. It starts logged out on
 * purpose; every other UI spec reuses the session from the setup project.
 */
import { sauceUsers } from '../../data/users';
import { expect, test } from '../../fixtures';

test.use({ storageState: { cookies: [], origins: [] } }); // start logged out

test.describe('Login', { tag: ['@ui', '@regression'] }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test(
    'standard user lands on the product list',
    { tag: '@smoke' },
    async ({ loginPage, inventoryPage }) => {
      await loginPage.login(sauceUsers.standard());

      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.items.first()).toBeVisible();
    },
  );

  test('locked-out user sees an error and stays on the login page', async ({ loginPage, page }) => {
    await loginPage.login(sauceUsers.lockedOut());

    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Sorry, this user has been locked out.',
    );
    await expect(page).toHaveURL('/');
  });
});
