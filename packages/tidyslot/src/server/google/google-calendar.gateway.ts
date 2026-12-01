import { z } from 'zod';
import { FREE_BUSY_MAX_DAYS } from '../../core/defaults';
import { splitRange } from '../../core/slots.util';
import { daysToMs } from '../../core/time.util';
import { UpstreamError } from '../errors';
import type { GoogleApiClient } from './google-api.client';
import type { TimeRange } from '../../types/booking';
import type { BookedEvent, CalendarGateway, CreatedCalendarEvent, NewCalendarEvent } from '../../types/calendar';

const API = 'https://www.googleapis.com/calendar/v3';

const FreeBusyResponse = z.object({
  calendars: z.record(
    z.string(),
    z.object({
      busy: z.array(z.object({ start: z.string(), end: z.string() })).default([]),
      errors: z.array(z.object({ reason: z.string() })).optional(),
    }),
  ),
});

/** Marks events this app created, so /ics never serves the host's other events. */
const MARKER_KEY = 'bookedVia';
const MARKER_VALUE = 'tidyslot';
/** Value used before the rename to Tidyslot; still honoured for events booked then. */
const LEGACY_MARKER_VALUE = '@baskinsen/booking';

const EventResponse = z.object({
  id: z.string(),
  iCalUID: z.string(),
  status: z.string().optional(),
  start: z.object({ dateTime: z.string().optional() }).optional(),
  end: z.object({ dateTime: z.string().optional() }).optional(),
  extendedProperties: z.object({ private: z.record(z.string(), z.string()).optional() }).optional(),
  hangoutLink: z.string().optional(),
  conferenceData: z
    .object({ entryPoints: z.array(z.object({ entryPointType: z.string(), uri: z.string() })).optional() })
    .optional(),
});

/** Reads free/busy from and writes events (with Google Meet) to the owner's calendar. */
export class GoogleCalendarGateway implements CalendarGateway {
  constructor(
    private readonly api: GoogleApiClient,
    private readonly calendarId: string,
  ) {}

  /** Busy times across the range. Long ranges are split, since Google rejects spans over ~90 days. */
  async busy(range: TimeRange): Promise<readonly TimeRange[]> {
    const chunks = splitRange(range, daysToMs(FREE_BUSY_MAX_DAYS));
    const results = await Promise.all(chunks.map((chunk) => this.busyChunk(chunk)));
    return results.flat();
  }

  private async busyChunk(range: TimeRange): Promise<readonly TimeRange[]> {
    const result = await this.api.request(
      `${API}/freeBusy`,
      {
        method: 'POST',
        body: {
          timeMin: new Date(range.start).toISOString(),
          timeMax: new Date(range.end).toISOString(),
          items: [{ id: this.calendarId }],
        },
      },
      FreeBusyResponse,
    );
    const calendar = Object.values(result.calendars)[0];
    if (!calendar || calendar.errors?.length) {
      throw new UpstreamError('google-calendar', `free/busy failed: ${calendar?.errors?.map((e) => e.reason).join(', ')}`);
    }
    return calendar.busy.map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }));
  }

  async createEvent(event: NewCalendarEvent): Promise<CreatedCalendarEvent> {
    const query = new URLSearchParams({ conferenceDataVersion: '1', sendUpdates: 'all' });
    const created = await this.api.request(
      `${API}/calendars/${encodeURIComponent(this.calendarId)}/events?${query}`,
      {
        method: 'POST',
        body: {
          summary: event.summary,
          description: event.description,
          start: { dateTime: new Date(event.range.start).toISOString(), timeZone: event.hostTimeZone },
          end: { dateTime: new Date(event.range.end).toISOString(), timeZone: event.hostTimeZone },
          attendees: [{ email: event.attendee.email, displayName: event.attendee.name }],
          guestsCanModify: false,
          guestsCanInviteOthers: true,
          conferenceData: {
            createRequest: { requestId: event.requestId, conferenceSolutionKey: { type: 'hangoutsMeet' } },
          },
          extendedProperties: { private: { [MARKER_KEY]: MARKER_VALUE } },
          reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 30 }, { method: 'email', minutes: 60 }] },
        },
      },
      EventResponse,
    );
    const meetingUrl =
      created.hangoutLink ?? created.conferenceData?.entryPoints?.find((e) => e.entryPointType === 'video')?.uri;
    if (!meetingUrl) throw new UpstreamError('google-calendar', `event ${created.id} was created without a Meet link`);
    return { id: created.id, icalUid: created.iCalUID, meetingUrl };
  }

  async bookedEvent(id: string): Promise<BookedEvent | undefined> {
    let event: z.infer<typeof EventResponse>;
    try {
      event = await this.api.request(
        `${API}/calendars/${encodeURIComponent(this.calendarId)}/events/${encodeURIComponent(id)}`,
        { method: 'GET' },
        EventResponse,
      );
    } catch (err) {
      if (err instanceof UpstreamError && (err.status === 404 || err.status === 410)) return undefined;
      throw err;
    }
    const start = event.start?.dateTime;
    const end = event.end?.dateTime;
    const meetingUrl =
      event.hangoutLink ?? event.conferenceData?.entryPoints?.find((e) => e.entryPointType === 'video')?.uri;
    const marker = event.extendedProperties?.private?.[MARKER_KEY];
    const ours = marker === MARKER_VALUE || marker === LEGACY_MARKER_VALUE;
    if (!ours || event.status === 'cancelled' || !start || !end || !meetingUrl) return undefined;
    return { id: event.id, icalUid: event.iCalUID, range: { start: Date.parse(start), end: Date.parse(end) }, meetingUrl };
  }
}
