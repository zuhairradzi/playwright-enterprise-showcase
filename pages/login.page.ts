/**
 * WHY a page object: every locator for a screen lives in ONE place. When the
 * UI changes, you fix one file, not forty tests.
 *
 * WHY page objects never assert: a page object describes what a user CAN do;
 * the test decides what SHOULD happen. Without assertions here, the same page
 * object serves happy-path and negative tests, and a failure always points to
 * the test that owns the expectation.
 */
import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../data/users';
import { step } from '../utils/step';

export class LoginPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.getByTestId('error');
  }

  @step
  async open(): Promise<void> {
    await this.page.goto('/');
  }

  @step
  async login({ username, password }: Credentials): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
