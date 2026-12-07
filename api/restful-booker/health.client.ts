import { BaseApiClient } from '../base-api.client';

export class HealthClient extends BaseApiClient {
  /** Returns the /ping status. Restful Booker answers 201 Created when it is up (a known quirk). */
  async ping(): Promise<number> {
    const { status } = await this.send({ method: 'GET', path: '/ping' });
    return status;
  }
}
