/**
 * DATA-DRIVEN: one test per scenario in test-data/bookings.json, each built by
 * bookingFactory (defaults + that scenario's overrides).
 * Calls the API directly for now; a typed API client arrives in the API step.
 */
import { expect, test } from '@playwright/test';
import { bookingFactory } from '../../data/factories/booking.factory';

test.describe('Create booking', { tag: ['@api', '@regression', '@data'] }, () => {
  for (const { name, booking } of bookingFactory.scenarios()) {
    test(`a ${name} is saved exactly as sent`, async ({ request }) => {
      const response = await request.post('/booking', {
        data: booking,
        headers: { Accept: 'application/json' },
      });

      expect(response.status()).toBe(200);
      const body = (await response.json()) as { bookingid: number; booking: unknown };
      expect(body.bookingid).toBeGreaterThan(0);
      expect(body.booking).toEqual(booking);
    });
  }
});
