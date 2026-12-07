/**
 * HYBRID the other way round: act through the UI (what a guest does), then
 * check through the API that the message was really stored, not just that
 * the page said "thanks".
 */
import { contactMessageFactory } from '../../data/factories/contact-message.factory';
import { expect, test } from '../../fixtures/hybrid.fixtures';

test.describe('Contact form @hybrid @regression', () => {
  const sentSubjects: string[] = [];

  // Each subject is unique, so this deletes only the messages this test sent.
  test.afterEach(async ({ messageClient }) => {
    for (const subject of sentSubjects.splice(0)) {
      const stored = await messageClient.findBySubject(subject);
      if (stored) await messageClient.delete(stored.messageid);
    }
  });

  test('a message sent through the UI is stored for the admin @smoke', async ({
    homePage,
    messageClient,
  }) => {
    const message = contactMessageFactory.build();
    sentSubjects.push(message.subject); // before sending, so clean-up runs even if the UI fails

    await homePage.open();
    await homePage.sendContactMessage(message);
    await expect(homePage.confirmationFor(message.name)).toBeVisible();

    // expect.poll retries the API call until it matches (or times out): an explicit wait, no sleep.
    await expect.poll(() => messageClient.findBySubject(message.subject)).toMatchObject(message);
  });
});
