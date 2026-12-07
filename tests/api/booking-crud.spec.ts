/**
 * Booking CRUD: every test creates its OWN booking in beforeEach and removes
 * it in afterEach, so tests never share data and can run in any order, in parallel.
 */
import type { Booking } from '../../api/restful-booker/schemas';
import { bookingFactory } from '../../data/factories/booking.factory';
import { expect, test } from '../../fixtures/api.fixtures';

test.describe('Booking CRUD @api @regression', () => {
  let original: Booking;
  let bookingId: number;

  test.beforeEach(async ({ bookingClient }) => {
    original = bookingFactory.build();
    ({ bookingid: bookingId } = await bookingClient.create(original));
  });

  // Clean up even when the test failed half-way; skip it if the test deleted the booking itself.
  test.afterEach(async ({ bookingClient }) => {
    if (await bookingClient.exists(bookingId)) await bookingClient.delete(bookingId);
  });

  test('a new booking can be read back unchanged @smoke', async ({ bookingClient }) => {
    expect(await bookingClient.get(bookingId)).toEqual(original);
  });

  test('PUT replaces the whole booking', async ({ bookingClient }) => {
    const replacement = bookingFactory.build({ firstname: 'Updated', depositpaid: false });

    await bookingClient.update(bookingId, replacement);

    expect(await bookingClient.get(bookingId)).toEqual(replacement);
  });

  test('PATCH changes only the fields sent', async ({ bookingClient }) => {
    const before = await bookingClient.get(bookingId);

    await bookingClient.patch(bookingId, { totalprice: 999 });

    expect(await bookingClient.get(bookingId)).toEqual({ ...before, totalprice: 999 });
  });

  test('DELETE removes the booking', async ({ bookingClient }) => {
    await bookingClient.delete(bookingId);

    expect(await bookingClient.exists(bookingId)).toBe(false);
  });

  test('changes without a token are refused', async ({ guestBookingClient, bookingClient }) => {
    const before = await bookingClient.get(bookingId);

    await expect(guestBookingClient.patch(bookingId, { totalprice: 1 })).rejects.toThrow(
      'returned 403',
    );
    await expect(guestBookingClient.delete(bookingId)).rejects.toThrow('returned 403');

    expect(await bookingClient.get(bookingId)).toEqual(before);
  });
});
