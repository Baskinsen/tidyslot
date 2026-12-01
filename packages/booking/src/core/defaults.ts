import type { RateLimitRule } from '../types/rate-limit';

export const DEFAULT_MEETING_TITLE = 'Book a call';
export const DEFAULT_MEETING_DESCRIPTION = 'A video call to talk through a project, a role, or something you are building.';
export const DEFAULT_LENGTHS: readonly number[] = [30];
export const DEFAULT_MIN_NOTICE_HOURS = 12;
export const DEFAULT_HORIZON_DAYS = 21;
/** Longest span asked of Google free/busy in one call (it rejects somewhere past 90 days). */
export const FREE_BUSY_MAX_DAYS = 60;
export const LOCATION_LABEL = 'Google Meet';

/** How long a slot stays claimed in the store after booking, covering calendar propagation lag. */
export const SLOT_HOLD_SECONDS = 15 * 60;
/** Lock granularity: a booking claims each block of this many minutes it covers. */
export const SLOT_BLOCK_MINUTES = 5;

export const DEFAULT_BOOKING_RATE_LIMITS: readonly RateLimitRule[] = [
  { windowSeconds: 60 * 60, max: 5 },
  { windowSeconds: 24 * 60 * 60, max: 15 },
];
export const DEFAULT_SLOTS_RATE_LIMITS: readonly RateLimitRule[] = [{ windowSeconds: 60, max: 30 }];

export const FIELD_LIMITS = { name: 80, email: 254, note: 1000 } as const;
export const MAX_BODY_BYTES = 8_192;

export const WEEKDAY_NUMBERS = { mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 7 } as const;
