/**
 * WHY step definitions are thin: each step is one call to a page object that
 * the plain specs already use, via the SAME fixtures (fixtures/ui.fixtures.ts).
 * Gherkin adds a readable layer on top of the framework; it is not a second framework.
 */
import { createBdd } from 'playwright-bdd';
import { credentialsFor } from '../../../data/users';
import { expect, test } from '../../../fixtures/ui.fixtures';

const { Given, When, Then } = createBdd(test);

Given('I am on the login page', async ({ loginPage }) => {
  await loginPage.open();
});

// Usernames come from test-data/users.json by role; the password from .env / CI secrets.
Given('I am logged in as the {string} user', async ({ loginPage, inventoryPage }, role: string) => {
  await loginPage.open();
  await loginPage.login(credentialsFor(role));
  await expect(inventoryPage.title).toHaveText('Products'); // the precondition really holds
});

When('I log in as the {string} user', async ({ loginPage }, role: string) => {
  await loginPage.login(credentialsFor(role));
});

Then('I see the product list', async ({ inventoryPage }) => {
  await expect(inventoryPage.title).toHaveText('Products');
  await expect(inventoryPage.items.first()).toBeVisible();
});

Then('I see the login error {string}', async ({ loginPage }, error: string) => {
  await expect(loginPage.errorMessage).toHaveText(error);
});

Then('I stay on the login page', async ({ page }) => {
  await expect(page).toHaveURL('/');
});
