/**
 * A valid contact-form message. The platform's rules: phone 11-21 characters,
 * subject 5-100, message 20-2000. The unique subject lets the test find
 * exactly its own message in a shared inbox.
 */
import { randomUUID } from 'node:crypto';
import type { ContactMessage } from '../../api/platform/schemas';

export const contactMessageFactory = {
  build(overrides: Partial<ContactMessage> = {}): ContactMessage {
    return {
      name: 'Student Tester',
      email: 'student.tester@example.com',
      phone: '01234567890',
      subject: `Room enquiry ${randomUUID().slice(0, 8)}`,
      description: 'Hello, is a double room available next month? Thank you.',
      ...overrides,
    };
  },
};
