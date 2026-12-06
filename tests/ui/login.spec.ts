/**
 * DATA-DRIVEN: one test per user in test-data/users.json.
 * Add a user to the JSON file and you get a new test, with no code change.
 *
 * This is the only spec that drives the login screen, so it starts logged out;
 * every other UI spec reuses the session from the setup project.
 */
import { credentialsFor, sauceUsers } from '../../data/users';
import { expect, test } from '../../fixtures';

test.use({ storageState: { cookies: [], origins: [] } }); // start logged out

test.describe('Login', { tag: ['@ui', '@regression', '@data'] }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  // Two loops instead of one loop with an `if`: each test has one clear expectation.
  for (const user of sauceUsers.filter((u) => u.outcome === 'logged-in')) {
    // eslint-disable-next-line playwright/valid-test-tags -- tags come from users.json, checked by zod
    test(
      `${user.description} (${user.username}) lands on the product list`,
      { tag: user.tags },
      async ({ loginPage, inventoryPage }) => {
        await loginPage.login(credentialsFor(user.role));

        await expect(inventoryPage.title).toHaveText('Products');
        await expect(inventoryPage.items.first()).toBeVisible();
      },
    );
  }

  for (const user of sauceUsers.filter((u) => u.outcome === 'refused')) {
    // eslint-disable-next-line playwright/valid-test-tags -- tags come from users.json, checked by zod
    test(
      `${user.description} (${user.username}) is refused with an error`,
      { tag: user.tags },
      async ({ loginPage, page }) => {
        await loginPage.login(credentialsFor(user.role));

        await expect(loginPage.errorMessage).toHaveText(user.error);
        await expect(page).toHaveURL('/');
      },
    );
  }
});
