/**
 * WHY a "world" fixture: Gherkin steps are separate functions, but a scenario
 * needs to remember things between them (the booking it sent, its id).
 * `world` is a fresh object per scenario, so scenarios never share state and
 * can run in parallel. Its teardown deletes the booking: the BDD version of afterEach.
 *
 * It extends the API fixtures, so steps get the same clients as tests/api specs.
 */
import type { Booking } from '../../../api/restful-booker/schemas';
import { test as apiTest } from '../../../fixtures/api.fixtures';

export interface BookingWorld {
  booking?: Booking;
  bookingId?: number;
  refusal?: unknown;
}

export const test = apiTest.extend<{ world: BookingWorld }>({
  world: async ({ bookingClient }, use) => {
    const world: BookingWorld = {};
    await use(world);
    if (world.bookingId !== undefined && (await bookingClient.exists(world.bookingId))) {
      await bookingClient.delete(world.bookingId);
    }
  },
});

/** Fails clearly when steps run in an order the feature file did not intend. */
export function required<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`No ${what} yet: check the order of the steps.`);
  return value;
}

export { expect } from '@playwright/test';
