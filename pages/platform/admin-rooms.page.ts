/** Admin room list (/admin/rooms). Needs the admin session: see fixtures/hybrid.fixtures.ts. */
import type { Locator, Page } from '@playwright/test';
import { step } from '../../utils/step';

export class AdminRoomsPage {
  readonly rooms: Locator;

  constructor(private readonly page: Page) {
    this.rooms = page.getByTestId('roomlisting');
  }

  @step
  async open(): Promise<void> {
    await this.page.goto('/admin/rooms');
  }

  /** The row for one room, found by its room name (e.g. "QA123456"). */
  room(roomName: string): Locator {
    return this.rooms.filter({ has: this.page.getByText(roomName, { exact: true }) });
  }
}
