import type { TimeRange } from './booking';

export interface NewCalendarEvent {
  readonly range: TimeRange;
  readonly summary: string;
  readonly description: string;
  readonly hostTimeZone: string;
  readonly attendee: { readonly name: string; readonly email: string };
  /** Unique per attempt; lets the calendar de-duplicate retried creates. */
  readonly requestId: string;
}

export interface CreatedCalendarEvent {
  readonly id: string;
  /** iCalendar UID of the event, shared by every invite and .ics copy of it. */
  readonly icalUid: string;
  readonly meetingUrl: string;
}

/** An event this booking app created, as read back for an .ics download. */
export interface BookedEvent {
  readonly id: string;
  readonly icalUid: string;
  readonly range: TimeRange;
  readonly meetingUrl: string;
}

/** The port the booking service talks to; Google Calendar in production. */
export interface CalendarGateway {
  busy(range: TimeRange): Promise<readonly TimeRange[]>;
  createEvent(event: NewCalendarEvent): Promise<CreatedCalendarEvent>;
  /** An event created by this app, or undefined if it is unknown, cancelled or someone else's. */
  bookedEvent(id: string): Promise<BookedEvent | undefined>;
}

export interface OutgoingEmail {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
}

export interface Mailer {
  send(email: OutgoingEmail): Promise<void>;
}

/** Minimal key-value port backing the slot lock and the rate limiter. */
export interface KeyValueStore {
  /** Sets the key only if absent. Returns true when it was set. */
  setIfAbsent(key: string, value: string, ttlSeconds: number): Promise<boolean>;
  delete(keys: readonly string[]): Promise<void>;
  /** Increments a counter, starting its expiry on first use. Returns the new count. */
  increment(key: string, ttlSeconds: number): Promise<number>;
}

/** A calendar plus (optionally) a way to email the host, as returned by `googleCalendar()`. */
export interface CalendarProvider {
  readonly calendar: CalendarGateway;
  readonly mailer?: Mailer;
}

/** The subset of an Upstash (or ioredis-compatible) client the store needs. */
export interface RedisLike {
  set(key: string, value: string, options: { nx: true; ex: number }): Promise<unknown>;
  del(...keys: string[]): Promise<unknown>;
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
}
