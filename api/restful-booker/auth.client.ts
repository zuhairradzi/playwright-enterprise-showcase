import { BaseApiClient } from '../base-api.client';
import { authResponseSchema, type AuthResponse, type BookerCredentials } from './schemas';

/** POST /auth: swaps a username and password for a token used by PUT, PATCH and DELETE. */
export class AuthClient extends BaseApiClient {
  /** Returns whatever the API answered: a token, or a reason it refused. */
  async login(credentials: BookerCredentials): Promise<AuthResponse> {
    return this.sendForJson(
      { method: 'POST', path: '/auth', data: credentials },
      200,
      authResponseSchema,
    );
  }

  /** For setup code that needs a token and treats a refusal as a broken environment. */
  async createToken(credentials: BookerCredentials): Promise<string> {
    const response = await this.login(credentials);
    if (!('token' in response)) {
      throw new Error(
        `Restful Booker refused the login: ${response.reason}. Check BOOKER_* in .env.`,
      );
    }
    return response.token;
  }
}
