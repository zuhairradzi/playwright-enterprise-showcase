/**
 * WHY a setup project: log in ONCE per run and save the session to a file.
 * Browser projects load that file (storageState), so most tests start already
 * logged in. That makes them faster and keeps them focused on their own feature.
 * Only tests/ui/login.spec.ts exercises the login screen itself.
 */
import { STANDARD_USER_STATE } from '../../config/paths';
import { credentialsFor } from '../../data/users';
import { expect, test as setup } from '../../fixtures/ui.fixtures';

setup.describe('Saved login session', () => {
  setup('log in as the standard user', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.open();
    await loginPage.login(credentialsFor('standard'));

    // Save only once the login has really worked, or every test would start broken.
    await expect(inventoryPage.title).toHaveText('Products');
    await page.context().storageState({ path: STANDARD_USER_STATE });
  });
});
