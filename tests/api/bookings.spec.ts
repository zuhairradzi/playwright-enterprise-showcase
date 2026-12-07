/**
 * DATA-DRIVEN: one test per scenario in test-data/bookings.json, each built by
 * bookingFactory (defaults + that scenario's overrides).
 */
import { bookingFactory } from '../../data/factories/booking.factory';
import { expect, test } from '../../fixtures/api.fixtures';

test.describe('Create booking @api @regression @data', () => {
  const createdIds: number[] = [];

  test.afterEach(async ({ bookingClient }) => {
    for (const id of createdIds.splice(0)) await bookingClient.delete(id);
  });

  for (const { name, booking } of bookingFactory.scenarios()) {
    test(`a ${name} is saved exactly as sent`, async ({ bookingClient }) => {
      const created = await bookingClient.create(booking);
      createdIds.push(created.bookingid);

      expect(created.booking).toEqual(booking);
    });
  }
});
