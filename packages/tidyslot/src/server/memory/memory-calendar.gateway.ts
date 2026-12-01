import type { TimeRange } from '../../types/booking';
import type { BookedEvent, CalendarGateway, CreatedCalendarEvent, NewCalendarEvent } from '../../types/calendar';

/** In-process calendar for local development and tests. Events vanish on restart. */
export class MemoryCalendarGateway implements CalendarGateway {
  readonly events: NewCalendarEvent[] = [];
  private readonly booked = new Map<string, BookedEvent>();

  constructor(private readonly busyRanges: TimeRange[] = []) {}

  async busy(range: TimeRange): Promise<readonly TimeRange[]> {
    const booked = this.events.map((e) => e.range);
    return [...this.busyRanges, ...booked].filter((b) => b.start < range.end && range.start < b.end);
  }

  async createEvent(event: NewCalendarEvent): Promise<CreatedCalendarEvent> {
    this.events.push(event);
    const id = `local-${this.events.length}`;
    const created = { id, icalUid: `${id}@booking.local`, meetingUrl: `https://meet.google.com/lookup/${id}` };
    this.booked.set(id, { ...created, range: event.range });
    return created;
  }

  async bookedEvent(id: string): Promise<BookedEvent | undefined> {
    return this.booked.get(id);
  }
}
