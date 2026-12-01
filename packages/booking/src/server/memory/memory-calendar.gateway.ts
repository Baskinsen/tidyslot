import type { TimeRange } from '../../types/booking';
import type { CalendarGateway, CreatedCalendarEvent, NewCalendarEvent } from '../../types/calendar';

/**
 * In-process calendar for local development and tests (CALENDAR_DRIVER=memory). Never used
 * when deployed: the config rejects it there.
 */
export class MemoryCalendarGateway implements CalendarGateway {
  readonly events: NewCalendarEvent[] = [];

  constructor(private readonly busyRanges: TimeRange[] = []) {}

  async busy(range: TimeRange): Promise<readonly TimeRange[]> {
    const booked = this.events.map((e) => e.range);
    return [...this.busyRanges, ...booked].filter((b) => b.start < range.end && range.start < b.end);
  }

  async createEvent(event: NewCalendarEvent): Promise<CreatedCalendarEvent> {
    this.events.push(event);
    const id = `local-${this.events.length}`;
    return { id, meetingUrl: `https://meet.google.com/lookup/${id}` };
  }
}
