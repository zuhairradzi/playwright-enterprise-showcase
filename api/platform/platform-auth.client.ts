import { ApiContractError, BaseApiClient } from '../base-api.client';
import type { PlatformCredentials } from './schemas';

/** Admin login on the platform. The token comes back as a cookie, not in the body. */
export class PlatformAuthClient extends BaseApiClient {
  async login(credentials: PlatformCredentials): Promise<string> {
    const { headers } = await this.sendExpecting(
      { method: 'POST', path: '/api/auth/login', data: credentials },
      200,
    );
    const token = /token=([^;]+)/.exec(headers['set-cookie'] ?? '')?.[1];
    if (!token) throw new ApiContractError('POST /api/auth/login set no token cookie.');
    return token;
  }
}
