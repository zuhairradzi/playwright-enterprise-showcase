/**
 * WHY: if the API is down, every API test will fail. One fast health check
 * tells you "environment problem" vs "real bug" in seconds.
 */
import { expect, test } from '../../fixtures/api.fixtures';

test.describe('Restful Booker health check @api @smoke @regression', () => {
  test('reports the API is up', async ({ healthClient }) => {
    // Restful Booker answers /ping with 201 Created (a documented quirk of the practice API).
    expect(await healthClient.ping()).toBe(201);
  });
});
