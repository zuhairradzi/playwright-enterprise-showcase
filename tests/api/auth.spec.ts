/**
 * Authentication on Restful Booker. Credentials come from .env / CI secrets
 * through the `bookerCredentials` fixture; the report shows them masked.
 */
import { expect, test } from '../../fixtures/api.fixtures';

test.describe('Restful Booker authentication @api @regression', () => {
  test('valid credentials get a token @smoke', async ({ authClient, bookerCredentials }) => {
    const response = await authClient.login(bookerCredentials);

    expect(response).toEqual({ token: expect.any(String) });
  });

  test('a wrong password gets no token', async ({ authClient, bookerCredentials }) => {
    const response = await authClient.login({
      ...bookerCredentials,
      password: `${bookerCredentials.password}-wrong`,
    });

    expect(response).toEqual({ reason: 'Bad credentials' });
  });
});
