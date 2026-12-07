/**
 * DATA-DRIVEN: one test per user in test-data/users.json.
 * Add a user to the JSON file and you get a new test, with no code change.
 *
 * This is the only spec that drives the login screen, so it starts logged out;
 * every other UI spec reuses the session from the setup project.
 */
import { credentialsFor, sauceUsers } from '../../data/users';
import { titleTags } from '../../utils/tags';
import { expect, test } from '../../fixtures/ui.fixtures';

test.use({ storageState: { cookies: [], origins: [] } }); // start logged out

test.describe('Login @ui @regression @data', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  // Two loops instead of one loop with an `if`: each test has one clear expectation.
  // Extra tags (e.g. @smoke) come from users.json and are appended to the title.
  for (const user of sauceUsers.filter((u) => u.outcome === 'logged-in')) {
    test(`${user.description} (${user.username}) lands on the product list${titleTags(user.tags)}`, async ({
      loginPage,
      inventoryPage,
    }) => {
      await loginPage.login(credentialsFor(user.role));

      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.items.first()).toBeVisible();
    });
  }

  for (const user of sauceUsers.filter((u) => u.outcome === 'refused')) {
    test(`${user.description} (${user.username}) is refused with an error${titleTags(user.tags)}`, async ({
      loginPage,
      page,
    }) => {
      await loginPage.login(credentialsFor(user.role));

      await expect(loginPage.errorMessage).toHaveText(user.error);
      await expect(page).toHaveURL('/');
    });
  }
});
