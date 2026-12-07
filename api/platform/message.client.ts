import { BaseApiClient } from '../base-api.client';
import {
  messageListSchema,
  storedMessageSchema,
  type MessageSummary,
  type StoredMessage,
} from './schemas';

/** The admin inbox: contact-form messages sent from the platform's home page. */
export class MessageClient extends BaseApiClient {
  async list(): Promise<MessageSummary[]> {
    const { messages } = await this.sendForJson(
      { method: 'GET', path: '/api/message', headers: this.authHeaders },
      200,
      messageListSchema,
    );
    return messages;
  }

  async get(messageId: number): Promise<StoredMessage> {
    return this.sendForJson(
      { method: 'GET', path: `/api/message/${messageId}`, headers: this.authHeaders },
      200,
      storedMessageSchema,
    );
  }

  /** The full message with this subject, or undefined if the inbox has none (yet). */
  async findBySubject(subject: string): Promise<StoredMessage | undefined> {
    const summary = (await this.list()).find((message) => message.subject === subject);
    return summary ? this.get(summary.id) : undefined;
  }

  async delete(messageId: number): Promise<void> {
    await this.sendExpecting(
      { method: 'DELETE', path: `/api/message/${messageId}`, headers: this.authHeaders },
      202,
    );
  }
}
