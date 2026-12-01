/** A meeting length a visitor can pick, in minutes (one of the host's configured lengths). */
export type MeetingLength = number;

/** A half-open time range [start, end) in UTC epoch milliseconds. */
export interface TimeRange {
  readonly start: number;
  readonly end: number;
}

/** One bookable weekly window, in the host's wall-clock time. */
export interface WeeklyWindow {
  /** ISO weekday: 1 = Monday … 7 = Sunday. */
  readonly weekday: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** "HH:MM", 24-hour. */
  readonly from: string;
  /** "HH:MM", 24-hour, later than `from`. */
  readonly to: string;
}

export interface AvailabilityRules {
  readonly timeZone: string;
  readonly windows: readonly WeeklyWindow[];
  readonly minNoticeMinutes: number;
  readonly horizonDays: number;
}

export interface BookingRequest {
  /** Slot start as an ISO 8601 UTC string. */
  readonly start: string;
  readonly length: MeetingLength;
  readonly name: string;
  readonly email: string;
  readonly note: string;
  /** The visitor's IANA time zone, used only to word the invite. */
  readonly timeZone: string;
}

export interface ConfirmedBooking {
  readonly start: string;
  readonly end: string;
  readonly meetingUrl: string;
  readonly eventId: string;
  /** iCalendar UID, so an .ics copy merges with the emailed invite instead of duplicating it. */
  readonly icalUid: string;
}

export interface SlotsResponse {
  readonly length: MeetingLength;
  readonly hostTimeZone: string;
  /** Server time the slots were computed at, ISO 8601; the client's notion of "today". */
  readonly generatedAt: string;
  /** Free slot starts, ISO 8601 UTC. */
  readonly slots: readonly string[];
}

/** What the widget needs to render, served by `GET {endpoint}/config`. Never includes secrets. */
export interface PublicBookingConfig {
  readonly host: {
    readonly name: string;
    readonly title?: string;
    readonly initials: string;
    readonly avatarUrl?: string;
    readonly website?: { readonly url: string; readonly label: string };
  };
  readonly meeting: {
    readonly title: string;
    readonly description: string;
    readonly locationLabel: string;
    readonly lengths: readonly MeetingLength[];
    readonly defaultLength: MeetingLength;
  };
  readonly hostTimeZone: string;
  readonly limits: { readonly name: number; readonly email: number; readonly note: number };
}

export type BookingErrorCode =
  | 'INVALID_INPUT'
  | 'SLOT_NOT_OFFERED'
  | 'SLOT_TAKEN'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'UPSTREAM_FAILED';

export interface ApiErrorBody {
  readonly error: { readonly code: BookingErrorCode; readonly message: string };
}
