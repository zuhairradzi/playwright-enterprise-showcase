/**
 * Restful Booker Platform home page: the public contact form.
 * Same rules as the Sauce Demo pages: locators + actions, never assertions.
 */
import type { Locator, Page } from '@playwright/test';
import type { ContactMessage } from '../../api/platform/schemas';
import { step } from '../../utils/step';

export class PlatformHomePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly subjectInput: Locator;
  readonly messageInput: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    // Labels first: they are what a user reads.
    this.nameInput = page.getByLabel('Name', { exact: true });
    this.emailInput = page.getByLabel('Email', { exact: true });
    this.phoneInput = page.getByLabel('Phone', { exact: true });
    this.subjectInput = page.getByLabel('Subject', { exact: true });
    // The "Message" label points at the wrong id (an accessibility bug in the site),
    // so the label cannot find the box. The test id is the stable fallback.
    this.messageInput = page.getByTestId('ContactDescription');
    this.submitButton = page.getByRole('button', { name: 'Submit' });
  }

  @step
  async open(): Promise<void> {
    await this.page.goto('/');
  }

  @step
  async sendContactMessage(message: ContactMessage): Promise<void> {
    await this.nameInput.fill(message.name);
    await this.emailInput.fill(message.email);
    await this.phoneInput.fill(message.phone);
    await this.subjectInput.fill(message.subject);
    await this.messageInput.fill(message.description);
    await this.submitButton.click();
  }

  /** The heading that replaces the form once a message is sent. */
  confirmationFor(name: string): Locator {
    return this.page.getByRole('heading', { name: `Thanks for getting in touch ${name}!` });
  }
}
