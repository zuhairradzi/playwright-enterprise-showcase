/**
 * Contract of the Restful Booker Platform API (automationintesting.online).
 * Same idea as api/restful-booker/schemas.ts: shape + types from one place.
 */
import { z } from 'zod';

export const ROOM_TYPES = ['Single', 'Twin', 'Double', 'Family', 'Suite'] as const;

export const roomInputSchema = z.object({
  roomName: z.string().min(1),
  type: z.enum(ROOM_TYPES),
  accessible: z.boolean(),
  roomPrice: z.number().positive(),
  features: z.array(z.string()),
  description: z.string(),
  image: z.string(),
});
export type RoomInput = z.infer<typeof roomInputSchema>;

export const roomSchema = roomInputSchema.extend({ roomid: z.number().int().positive() });
export type Room = z.infer<typeof roomSchema>;

export const roomListSchema = z.object({ rooms: z.array(roomSchema) });

export const contactMessageSchema = z.object({
  name: z.string(),
  email: z.email(),
  phone: z.string(),
  subject: z.string(),
  description: z.string(),
});
export type ContactMessage = z.infer<typeof contactMessageSchema>;

export const storedMessageSchema = contactMessageSchema.extend({
  messageid: z.number().int().positive(),
});
export type StoredMessage = z.infer<typeof storedMessageSchema>;

// The inbox lists summaries only; GET /api/message/{id} returns the full message.
export const messageListSchema = z.object({
  messages: z.array(
    z.object({ id: z.number().int(), name: z.string(), subject: z.string(), read: z.boolean() }),
  ),
});
export type MessageSummary = z.infer<typeof messageListSchema>['messages'][number];

export interface PlatformCredentials {
  username: string;
  password: string;
}
