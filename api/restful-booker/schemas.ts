/**
 * WHY schemas: they are the API contract written as code. A response that
 * loses a field, or turns a number into a string, fails here with the exact
 * field path, instead of as `undefined` three assertions later.
 * The same schemas give us the TypeScript types, so they never drift apart.
 */
import { z } from 'zod';

export const bookingSchema = z.object({
  firstname: z.string(),
  lastname: z.string(),
  totalprice: z.number(),
  depositpaid: z.boolean(),
  bookingdates: z.object({ checkin: z.iso.date(), checkout: z.iso.date() }),
  additionalneeds: z.string().optional(),
});
export type Booking = z.infer<typeof bookingSchema>;

export const createdBookingSchema = z.object({
  bookingid: z.number().int().positive(),
  booking: bookingSchema,
});
export type CreatedBooking = z.infer<typeof createdBookingSchema>;

// Restful Booker answers bad credentials with 200 OK and a reason, not 401.
export const authResponseSchema = z.union([
  z.object({ token: z.string().min(1) }),
  z.object({ reason: z.string() }),
]);
export type AuthResponse = z.infer<typeof authResponseSchema>;

export interface BookerCredentials {
  username: string;
  password: string;
}
