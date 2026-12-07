/** Booking API steps: the same bookingClient and bookingFactory as tests/api specs. */
import { createBdd } from 'playwright-bdd';
import { bookingFactory } from '../../../data/factories/booking.factory';
import { expect, required, test } from './booking.fixtures';

const { Given, When, Then } = createBdd(test);

function unknownAction(action: string, known: string[]): never {
  throw new Error(`Unknown action "${action}" in booking.feature. Use: ${known.join(', ')}`);
}

Given('a booking for a {string}', ({ world }, scenario: string) => {
  world.booking = bookingFactory.forScenario(scenario);
});

Given('an existing booking', async ({ bookingClient, world }) => {
  world.booking = bookingFactory.build();
  world.bookingId = (await bookingClient.create(world.booking)).bookingid;
});

When('I create the booking', async ({ bookingClient, world }) => {
  const created = await bookingClient.create(required(world.booking, 'booking'));
  world.bookingId = created.bookingid;
});

When(
  'a guest tries to {string} the booking',
  async ({ guestBookingClient, world }, action: string) => {
    const id = required(world.bookingId, 'booking id');
    const attempts: Record<string, () => Promise<unknown>> = {
      change: () => guestBookingClient.patch(id, { totalprice: 1 }),
      delete: () => guestBookingClient.delete(id),
    };
    const attempt = attempts[action] ?? unknownAction(action, Object.keys(attempts));
    // Keep the error instead of failing here: the Then step decides what was expected.
    world.refusal = await attempt().then(
      () => undefined,
      (error: unknown) => error,
    );
  },
);

Then('the API returns a new booking id', ({ world }) => {
  expect(world.bookingId).toBeGreaterThan(0);
});

Then('reading the booking back returns what I sent', async ({ bookingClient, world }) => {
  const saved = await bookingClient.get(required(world.bookingId, 'booking id'));
  expect(saved).toEqual(world.booking);
});

Then('the API refuses with status {int}', ({ world }, status: number) => {
  expect(world.refusal).toMatchObject({ status });
});

Then('the booking is unchanged', async ({ bookingClient, world }) => {
  const saved = await bookingClient.get(required(world.bookingId, 'booking id'));
  expect(saved).toEqual(world.booking);
});
