/**
 * HYBRID: set up through the API (fast, exact), check through the UI (what
 * the admin really sees). The UI part never creates data, it only looks.
 */
import { roomFactory } from '../../data/factories/room.factory';
import { expect, test } from '../../fixtures/hybrid.fixtures';

test.describe('Rooms @hybrid @regression', () => {
  const createdRoomIds: number[] = [];

  // Clean up through the API, even when the test failed: the public site stays tidy.
  test.afterEach(async ({ roomClient }) => {
    for (const roomId of createdRoomIds.splice(0)) await roomClient.delete(roomId);
  });

  test('a room created through the API appears in the admin room list @smoke', async ({
    roomClient,
    adminRoomsPage,
  }) => {
    const room = await roomClient.create(roomFactory.build({ type: 'Family', roomPrice: 175 }));
    createdRoomIds.push(room.roomid);

    await adminRoomsPage.open();

    const row = adminRoomsPage.room(room.roomName);
    await expect(row).toBeVisible();
    await expect(row).toContainText(room.type);
    await expect(row).toContainText(String(room.roomPrice));
  });
});
