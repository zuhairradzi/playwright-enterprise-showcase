/**
 * WHY: the cheapest proof that browsers, baseURL, config and reporters are wired up.
 * Real UI journeys arrive later, built on page objects.
 */
import { expect, test } from '@playwright/test';

test.describe('Sauce Demo login page', { tag: ['@smoke', '@regression', '@ui'] }, () => {
  test('shows the login form', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('username')).toBeVisible();
    await expect(page.getByTestId('password')).toBeVisible();
    await expect(page.getByTestId('login-button')).toBeEnabled();
  });
});
