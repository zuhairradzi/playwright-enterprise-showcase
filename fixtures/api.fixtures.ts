/**
 * API fixtures for Restful Booker. Specs ask for a client, never build one,
 * and never see a password: the token is fetched here from secrets.
 *
 * `bookingClient` carries an admin token; `guestBookingClient` has none, so a
 * spec can prove the API refuses changes from someone who is not logged in.
 */
// Same root as every other fixture file, so BDD steps can use these clients too.
import { test as base } from './base.fixtures';
import { AuthClient } from '../api/restful-booker/auth.client';
import { BookingClient } from '../api/restful-booker/booking.client';
import { HealthClient } from '../api/restful-booker/health.client';
import type { BookerCredentials } from '../api/restful-booker/schemas';
import { env, secret } from '../config/env';

interface ApiFixtures {
  bookerCredentials: BookerCredentials;
  healthClient: HealthClient;
  authClient: AuthClient;
  bookingClient: BookingClient;
  guestBookingClient: BookingClient;
}

export const test = base.extend<ApiFixtures>({
  // A fixture, not a constant: secret() only runs (and only fails) in tests that need it.
  // eslint-disable-next-line no-empty-pattern -- Playwright needs the {} even with no dependencies
  bookerCredentials: async ({}, use) => {
    await use({ username: secret('BOOKER_USERNAME'), password: secret('BOOKER_PASSWORD') });
  },
  healthClient: async ({ request }, use) => {
    await use(new HealthClient(request, env.API_BASE_URL));
  },
  authClient: async ({ request }, use) => {
    await use(new AuthClient(request, env.API_BASE_URL));
  },
  bookingClient: async ({ request, authClient, bookerCredentials }, use) => {
    const token = await authClient.createToken(bookerCredentials);
    await use(new BookingClient(request, env.API_BASE_URL, token));
  },
  guestBookingClient: async ({ request }, use) => {
    await use(new BookingClient(request, env.API_BASE_URL));
  },
});

export { expect } from '@playwright/test';
