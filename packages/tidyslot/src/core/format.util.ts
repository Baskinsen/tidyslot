import type { TimeRange } from '../types/booking';

/** "Tue 9 Dec 2026, 7:00–7:30 pm" in the given zone. */
export function formatRange(range: TimeRange, timeZone: string, locale = 'en-GB'): string {
  const day = new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(range.start);
  const time = new Intl.DateTimeFormat(locale, { timeZone, hour: 'numeric', minute: '2-digit', hour12: true });
  return `${day}, ${time.formatRange(range.start, range.end)}`;
}

/** "7:00 pm" in the given zone. */
export function formatTime(epochMs: number, timeZone: string, locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, { timeZone, hour: 'numeric', minute: '2-digit', hour12: true }).format(epochMs);
}

/** "YYYY-MM-DD" of the instant in the given zone; used to group slots by the visitor's day. */
export function dayKey(epochMs: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(epochMs);
}

/** A readable zone label such as "Lagos (GMT+1)". */
export function timeZoneLabel(timeZone: string, at: number = Date.now()): string {
  const city = timeZone.split('/').pop()?.replaceAll('_', ' ') ?? timeZone;
  const offset =
    new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value ?? '';
  return offset ? `${city} (${offset})` : city;
}
