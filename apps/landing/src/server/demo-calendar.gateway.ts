import 'server-only';
import type { BookedEvent, CalendarGateway, CreatedCalendarEvent, NewCalendarEvent, TimeRange } from 'tidyslot/server';

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const DEMO_MEETING_URL = 'https://tidyslot.ayooluwa.me/#demo';

/**
 * A pretend calendar for the landing page demo. Each day has two made-up busy hours so the
 * calendar looks lived-in, bookings are remembered by this server instance (so booking the same
 * slot twice shows the 409), and event ids carry their own times, so the .ics link works on
 * whichever instance serves it. Nothing touches a real calendar.
 */
export class DemoCalendarGateway implements CalendarGateway {
  private readonly booked: TimeRange[] = [];

  async busy(range: TimeRange): Promise<readonly TimeRange[]> {
    const pretend: TimeRange[] = [];
    for (let day = Math.floor(range.start / DAY_MS); day * DAY_MS < range.end; day += 1) {
      for (const hour of [9 + (day % 3), 13 + ((day * 3) % 4)]) {
        const start = day * DAY_MS + hour * HOUR_MS;
        pretend.push({ start, end: start + HOUR_MS });
      }
    }
    return [...pretend, ...this.booked].filter((b) => b.start < range.end && range.start < b.end);
  }

  async createEvent(event: NewCalendarEvent): Promise<CreatedCalendarEvent> {
    this.booked.push(event.range);
    const id = `demo_${event.range.start.toString(36)}_${event.range.end.toString(36)}`;
    return { id, icalUid: `${id}@demo.tidyslot`, meetingUrl: DEMO_MEETING_URL };
  }

  async bookedEvent(id: string): Promise<BookedEvent | undefined> {
    const match = /^demo_([0-9a-z]+)_([0-9a-z]+)$/.exec(id);
    if (!match?.[1] || !match[2]) return undefined;
    const start = parseInt(match[1], 36);
    const end = parseInt(match[2], 36);
    if (!(end > start && end - start <= 4 * HOUR_MS)) return undefined;
    return { id, icalUid: `${id}@demo.tidyslot`, range: { start, end }, meetingUrl: DEMO_MEETING_URL };
  }
}
