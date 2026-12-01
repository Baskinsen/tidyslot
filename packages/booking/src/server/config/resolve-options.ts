import { z } from 'zod';
import {
  DEFAULT_BOOKING_RATE_LIMITS,
  DEFAULT_HORIZON_DAYS,
  DEFAULT_LENGTHS,
  DEFAULT_MEETING_DESCRIPTION,
  DEFAULT_MEETING_TITLE,
  DEFAULT_MIN_NOTICE_HOURS,
  DEFAULT_SLOTS_RATE_LIMITS,
  FIELD_LIMITS,
  LOCATION_LABEL,
  SLOT_BLOCK_MINUTES,
  WEEKDAY_NUMBERS,
} from '../../core/defaults';
import { isValidTimeZone, parseClock } from '../../core/time.util';
import { BookingConfigError } from '../errors';
import type { WeeklyWindow } from '../../types/booking';
import type { ResolvedConfig } from '../../types/internal';
import type { BookingOptions } from '../../types/options';

const RANGE = /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-4]):[0-5]\d$/;

const RateRule = z.object({ windowSeconds: z.number().int().positive(), max: z.number().int().positive() });

const OptionsSchema = z.object({
  host: z.object({
    name: z.string().trim().min(1, 'host.name is required'),
    email: z.email('host.email must be an email address'),
    timeZone: z.string().refine(isValidTimeZone, 'host.timeZone must be an IANA zone such as "Europe/London"'),
    title: z.string().trim().min(1).optional(),
    initials: z.string().trim().min(1).max(3).optional(),
    avatarUrl: z.url().optional(),
    website: z.object({ url: z.url(), label: z.string().trim().min(1).optional() }).optional(),
  }),
  meeting: z
    .object({
      title: z.string().trim().min(1).optional(),
      description: z.string().trim().min(1).optional(),
      lengths: z
        .array(
          z
            .number()
            .int()
            .positive()
            .max(240)
            .refine((n) => n % SLOT_BLOCK_MINUTES === 0, `meeting lengths must be multiples of ${SLOT_BLOCK_MINUTES}`),
        )
        .min(1)
        .optional(),
      defaultLength: z.number().optional(),
    })
    .optional(),
  availability: z.object({
    weekly: z.partialRecord(
      z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']),
      z.array(
        z
          .string()
          .regex(RANGE, 'weekly hours look like "09:00-17:00"')
          .refine((r) => {
            const [from, to] = r.split('-');
            return parseClock(from ?? '') < parseClock(to ?? '');
          }, 'each range must end after it starts'),
      ),
    ),
    minNoticeHours: z.number().min(0).optional(),
    horizonDays: z.number().int().min(1).max(365).optional(),
  }),
  notifyHost: z.boolean().optional(),
  rateLimit: z.object({ bookings: z.array(RateRule).optional(), slots: z.array(RateRule).optional() }).optional(),
});

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function weeklyWindows(weekly: Partial<Record<keyof typeof WEEKDAY_NUMBERS, readonly string[]>>): WeeklyWindow[] {
  const windows: WeeklyWindow[] = [];
  for (const [day, ranges] of Object.entries(weekly) as [keyof typeof WEEKDAY_NUMBERS, readonly string[]][]) {
    for (const range of ranges) {
      const [from, to] = range.split('-');
      if (from && to) windows.push({ weekday: WEEKDAY_NUMBERS[day], from, to });
    }
  }
  return windows;
}

/** Validates `createBooking()` options and fills in defaults. Throws one error naming every problem. */
export function resolveOptions(options: BookingOptions): ResolvedConfig {
  const result = OptionsSchema.safeParse(options);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join('.') || 'options'}: ${i.message}`);
    throw new BookingConfigError(`Invalid booking options:\n  - ${problems.join('\n  - ')}`);
  }
  const o = result.data;
  const lengths = [...new Set(o.meeting?.lengths ?? DEFAULT_LENGTHS)].sort((a, b) => a - b);
  const defaultLength = o.meeting?.defaultLength ?? lengths[0] ?? 30;
  if (!lengths.includes(defaultLength)) {
    throw new BookingConfigError(`Invalid booking options:\n  - meeting.defaultLength must be one of the lengths`);
  }
  const windows = weeklyWindows(o.availability.weekly);
  if (windows.length === 0) {
    throw new BookingConfigError('Invalid booking options:\n  - availability.weekly needs at least one range');
  }

  return {
    public: {
      host: {
        name: o.host.name,
        initials: o.host.initials ?? initialsOf(o.host.name),
        ...(o.host.title ? { title: o.host.title } : {}),
        ...(o.host.avatarUrl ? { avatarUrl: o.host.avatarUrl } : {}),
        ...(o.host.website
          ? { website: { url: o.host.website.url, label: o.host.website.label ?? new URL(o.host.website.url).host } }
          : {}),
      },
      meeting: {
        title: o.meeting?.title ?? DEFAULT_MEETING_TITLE,
        description: o.meeting?.description ?? DEFAULT_MEETING_DESCRIPTION,
        locationLabel: LOCATION_LABEL,
        lengths,
        defaultLength,
      },
      hostTimeZone: o.host.timeZone,
      limits: FIELD_LIMITS,
    },
    rules: {
      timeZone: o.host.timeZone,
      windows,
      minNoticeMinutes: (o.availability.minNoticeHours ?? DEFAULT_MIN_NOTICE_HOURS) * 60,
      horizonDays: o.availability.horizonDays ?? DEFAULT_HORIZON_DAYS,
    },
    host: { name: o.host.name, email: o.host.email },
    lengths,
    rateLimits: {
      bookings: o.rateLimit?.bookings ?? DEFAULT_BOOKING_RATE_LIMITS,
      slots: o.rateLimit?.slots ?? DEFAULT_SLOTS_RATE_LIMITS,
    },
  };
}
