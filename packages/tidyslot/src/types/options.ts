import type { CalendarProvider, KeyValueStore } from './calendar';
import type { PublicBookingConfig } from './booking';
import type { AppLogger } from './logger';
import type { RateLimitRule } from './rate-limit';

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

/** Everything `createBooking()` accepts. Only `host`, `availability` and `calendar` are required. */
export interface BookingOptions {
  readonly host: {
    /** Shown on the page and in invites. */
    readonly name: string;
    /** Where new-booking notifications go. */
    readonly email: string;
    /** IANA zone the weekly hours are written in, e.g. "Africa/Lagos". */
    readonly timeZone: string;
    readonly title?: string;
    /** Defaults to the first letters of the name. */
    readonly initials?: string;
    readonly avatarUrl?: string;
    /** "Back to …" link on the confirmation screen. */
    readonly website?: { readonly url: string; readonly label?: string };
  };
  readonly meeting?: {
    /** Defaults to "Book a call". */
    readonly title?: string;
    readonly description?: string;
    /** Minutes. Defaults to [30]. */
    readonly lengths?: readonly number[];
    readonly defaultLength?: number;
  };
  readonly availability: {
    /** Bookable hours per weekday in host time, e.g. { mon: ['09:00-12:00', '14:00-17:00'] }. */
    readonly weekly: Partial<Record<Weekday, readonly string[]>>;
    /** Minimum notice before a slot, in hours. Defaults to 12. */
    readonly minNoticeHours?: number;
    /** How far ahead slots are offered, in days. Defaults to 21. */
    readonly horizonDays?: number;
  };
  /** Where availability is read and events are created: `googleCalendar({...})` or `memoryCalendar()`. */
  readonly calendar: CalendarProvider;
  /** Shared store for the double-booking lock and rate limits. Defaults to `memoryStore()` (single instance only). */
  readonly store?: KeyValueStore;
  /** Email the host about each booking through the calendar provider's mailer. Defaults to true. */
  readonly notifyHost?: boolean;
  readonly rateLimit?: {
    readonly bookings?: readonly RateLimitRule[];
    readonly slots?: readonly RateLimitRule[];
  };
  /** Identifies the caller for rate limiting. Defaults to the first x-forwarded-for address. */
  readonly clientKey?: (request: Request) => string;
  /** Defaults to a JSON logger on the console. Pass pino or similar. */
  readonly logger?: AppLogger;
}

export interface GoogleCalendarOptions {
  readonly clientId: string;
  readonly clientSecret: string;
  /** Minted once with `npx tidyslot-google-auth`. */
  readonly refreshToken: string;
  /** Defaults to "primary". */
  readonly calendarId?: string;
  /** Also email the host through Gmail (needs the gmail.send scope). Defaults to true. */
  readonly sendHostEmail?: boolean;
}

export type GoogleCredentials = Pick<GoogleCalendarOptions, 'clientId' | 'clientSecret' | 'refreshToken'>;

export interface BookingApi {
  /** Mount on GET {base}/[...path]: serves /config and /slots. */
  readonly GET: (request: Request) => Promise<Response>;
  /** Mount on POST {base}/[...path]: serves /bookings. */
  readonly POST: (request: Request) => Promise<Response>;
  /** The settings the widget receives, for rendering server-side if you prefer. */
  readonly publicConfig: PublicBookingConfig;
}
