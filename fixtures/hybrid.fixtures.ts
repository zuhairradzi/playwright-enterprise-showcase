/**
 * Hybrid fixtures for the Restful Booker Platform, where one system has both
 * a UI and an API. Use each for what it is best at:
 *   - API: fast setup, clean-up and checks behind the screen,
 *   - UI: the journey a real user takes.
 *
 * `adminRoomsPage` logs in through the API and hands the token to the browser
 * as a cookie, so the test never fills in the admin login form: that screen
 * is not what the test is about, and the API does it in milliseconds.
 */
import { MessageClient } from '../api/platform/message.client';
import { PlatformAuthClient } from '../api/platform/platform-auth.client';
import { RoomClient } from '../api/platform/room.client';
import { env, secret } from '../config/env';
import { AdminRoomsPage } from '../pages/platform/admin-rooms.page';
import { PlatformHomePage } from '../pages/platform/home.page';
import { test as withEvidence } from './evidence.fixtures';

interface HybridFixtures {
  adminToken: string;
  roomClient: RoomClient;
  messageClient: MessageClient;
  homePage: PlatformHomePage;
  adminRoomsPage: AdminRoomsPage;
}

export const test = withEvidence.extend<HybridFixtures>({
  adminToken: async ({ request }, use) => {
    const auth = new PlatformAuthClient(request, env.HYBRID_BASE_URL);
    await use(
      await auth.login({
        username: secret('PLATFORM_ADMIN_USERNAME'),
        password: secret('PLATFORM_ADMIN_PASSWORD'),
      }),
    );
  },
  roomClient: async ({ request, adminToken }, use) => {
    await use(new RoomClient(request, env.HYBRID_BASE_URL, adminToken));
  },
  messageClient: async ({ request, adminToken }, use) => {
    await use(new MessageClient(request, env.HYBRID_BASE_URL, adminToken));
  },
  homePage: async ({ page }, use) => {
    await use(new PlatformHomePage(page));
  },
  adminRoomsPage: async ({ page, adminToken }, use) => {
    await page
      .context()
      .addCookies([{ name: 'token', value: adminToken, url: env.HYBRID_BASE_URL }]);
    await use(new AdminRoomsPage(page));
  },
});

export { expect } from '@playwright/test';
