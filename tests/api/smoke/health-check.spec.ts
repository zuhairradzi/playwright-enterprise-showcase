/**
 * WHY: if the API is down, every API and hybrid test will fail. One fast
 * health check tells you "environment problem" vs "real bug" in seconds.
 */
import { expect, test } from '@playwright/test';

test.describe('Restful Booker health check', { tag: ['@smoke', '@regression', '@api'] }, () => {
  test('reports the API is up', async ({ request }) => {
    const response = await request.get('/ping');

    // Restful Booker answers /ping with 201 Created (a documented quirk of the practice API).
    expect(response.status()).toBe(201);
  });
});
