/**
 * WHY a factory: a test says only what is special about ITS booking
 * (`bookingFactory.build({ depositpaid: false })`) and gets valid,
 * unique data for everything else. Defaults live in test-data/bookings.json.
 * Dates are calculated, never stored, so the data never goes stale.
 */
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Booking } from '../../api/restful-booker/schemas';
import { loadJson } from '../loaders/data-file.loader';

const bookingInputSchema = z.object({
  firstname: z.string().min(1),
  lastname: z.string().min(1),
  totalprice: z.number().int().nonnegative(),
  depositpaid: z.boolean(),
  additionalneeds: z.string(),
  checkinInDays: z.number().int().nonnegative(),
  nights: z.number().int().positive(),
});

export type BookingInput = z.infer<typeof bookingInputSchema>;

const bookingsFile = loadJson(
  'bookings.json',
  z.object({
    defaults: bookingInputSchema,
    scenarios: z.record(z.string(), bookingInputSchema.partial()),
  }),
);

function isoDatePlusDays(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10); // YYYY-MM-DD
}

export const bookingFactory = {
  /** Defaults from bookings.json, then your overrides. */
  build(overrides: Partial<BookingInput> = {}): Booking {
    const input = { ...bookingsFile.defaults, ...overrides };
    return {
      firstname: input.firstname,
      // A unique last name keeps parallel tests from finding each other's bookings.
      lastname: overrides.lastname ?? `${input.lastname}-${randomUUID().slice(0, 8)}`,
      totalprice: input.totalprice,
      depositpaid: input.depositpaid,
      bookingdates: {
        checkin: isoDatePlusDays(input.checkinInDays),
        checkout: isoDatePlusDays(input.checkinInDays + input.nights),
      },
      additionalneeds: input.additionalneeds,
    };
  },

  /** One named scenario from bookings.json, e.g. "one-night stay" (used by BDD steps). */
  forScenario(name: string): Booking {
    const overrides = bookingsFile.scenarios[name];
    if (!overrides) throw new Error(`No booking scenario "${name}" in test-data/bookings.json`);
    return this.build(overrides);
  },

  /** Every named scenario in bookings.json, ready to loop over in a spec. */
  scenarios(): { name: string; booking: Booking }[] {
    return Object.keys(bookingsFile.scenarios).map((name) => ({
      name,
      booking: this.forScenario(name),
    }));
  },
};
