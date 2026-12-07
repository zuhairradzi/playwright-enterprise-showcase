import { BaseApiClient } from '../base-api.client';
import { roomListSchema, roomSchema, type Room, type RoomInput } from './schemas';

/** Rooms on the platform. Listing is public; creating and deleting need the admin token. */
export class RoomClient extends BaseApiClient {
  async create(room: RoomInput): Promise<Room> {
    return this.sendForJson(
      { method: 'POST', path: '/api/room', data: room, headers: this.authHeaders },
      201,
      roomSchema,
    );
  }

  async list(): Promise<Room[]> {
    const { rooms } = await this.sendForJson(
      { method: 'GET', path: '/api/room' },
      200,
      roomListSchema,
    );
    return rooms;
  }

  async delete(roomId: number): Promise<void> {
    await this.sendExpecting(
      { method: 'DELETE', path: `/api/room/${roomId}`, headers: this.authHeaders },
      202,
    );
  }
}
