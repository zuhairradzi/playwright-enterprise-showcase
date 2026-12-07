/**
 * A valid platform room. The name is unique per call, so parallel tests (and
 * other students using the same public site) never see each other's rooms.
 */
import { randomInt } from 'node:crypto';
import type { RoomInput } from '../../api/platform/schemas';

export const roomFactory = {
  build(overrides: Partial<RoomInput> = {}): RoomInput {
    return {
      roomName: `QA${randomInt(100_000, 999_999)}`,
      type: 'Double',
      accessible: true,
      roomPrice: 120,
      features: ['WiFi', 'TV'],
      description: 'Created by an automated test; deleted again when the test ends.',
      image: '/images/room2.jpg',
      ...overrides,
    };
  },
};
