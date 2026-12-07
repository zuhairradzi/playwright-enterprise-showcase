import { BaseApiClient } from '../base-api.client';
import { bookingSchema, createdBookingSchema, type Booking, type CreatedBooking } from './schemas';

/**
 * Booking CRUD on Restful Booker. Reading and creating are open to anyone;
 * changing and deleting need the token from AuthClient, sent as a cookie.
 * Without a token the client still works, so specs can prove the API refuses.
 */
export class BookingClient extends BaseApiClient {
  async create(booking: Booking): Promise<CreatedBooking> {
    return this.sendForJson(
      { method: 'POST', path: '/booking', data: booking },
      200,
      createdBookingSchema,
    );
  }

  async get(id: number): Promise<Booking> {
    return this.sendForJson({ method: 'GET', path: `/booking/${id}` }, 200, bookingSchema);
  }

  /** true when the booking can be read, false when the API answers 404. */
  async exists(id: number): Promise<boolean> {
    const { status } = await this.send({ method: 'GET', path: `/booking/${id}` });
    return status === 200;
  }

  /** PUT replaces the whole booking. */
  async update(id: number, booking: Booking): Promise<Booking> {
    return this.sendForJson(
      { method: 'PUT', path: `/booking/${id}`, data: booking, headers: this.authHeaders },
      200,
      bookingSchema,
    );
  }

  /** PATCH changes only the fields you send. */
  async patch(id: number, changes: Partial<Booking>): Promise<Booking> {
    return this.sendForJson(
      { method: 'PATCH', path: `/booking/${id}`, data: changes, headers: this.authHeaders },
      200,
      bookingSchema,
    );
  }

  // Restful Booker answers a successful DELETE with 201 Created: a known quirk.
  async delete(id: number): Promise<void> {
    await this.sendExpecting(
      { method: 'DELETE', path: `/booking/${id}`, headers: this.authHeaders },
      201,
    );
  }
}
