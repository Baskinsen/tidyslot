import type { AvailabilityRules, MeetingLength, TimeRange } from '../types/booking';
import { addDays, daysToMs, isoWeekday, minutesToMs, parseClock, zonedDate, zonedTimeToEpoch } from './time.util';

/** The window in which slots may start: from the notice cut-off to the end of the horizon. */
export function bookingHorizon(rules: AvailabilityRules, now: number): TimeRange {
  return { start: now + minutesToMs(rules.minNoticeMinutes), end: now + daysToMs(rules.horizonDays) };
}

/** Every slot the weekly rules offer within the horizon, before checking the calendar. */
export function candidateSlots(rules: AvailabilityRules, length: MeetingLength, now: number): TimeRange[] {
  const horizon = bookingHorizon(rules, now);
  const lengthMs = minutesToMs(length);
  const firstDay = zonedDate(rules.timeZone, now);
  const slots: TimeRange[] = [];

  for (let offset = 0; offset <= rules.horizonDays; offset += 1) {
    const day = addDays(firstDay, offset);
    const weekday = isoWeekday(day);
    for (const window of rules.windows) {
      if (window.weekday !== weekday) continue;
      const windowEnd = zonedTimeToEpoch(day, parseClock(window.to), rules.timeZone);
      let start = zonedTimeToEpoch(day, parseClock(window.from), rules.timeZone);
      for (; start + lengthMs <= windowEnd; start += lengthMs) {
        if (start >= horizon.start && start < horizon.end) slots.push({ start, end: start + lengthMs });
      }
    }
  }
  return slots.sort((a, b) => a.start - b.start);
}

export function overlaps(a: TimeRange, b: TimeRange): boolean {
  return a.start < b.end && b.start < a.end;
}

export function freeSlots(candidates: readonly TimeRange[], busy: readonly TimeRange[]): TimeRange[] {
  return candidates.filter((slot) => !busy.some((b) => overlaps(slot, b)));
}

/** The offered slot that starts exactly at `start`, if the rules offer one. */
export function findOfferedSlot(
  rules: AvailabilityRules,
  length: MeetingLength,
  start: number,
  now: number,
): TimeRange | undefined {
  return candidateSlots(rules, length, now).find((slot) => slot.start === start);
}

/** Start times of each fixed-size block the range covers; used as lock keys. */
export function coveredBlocks(range: TimeRange, blockMinutes: number): number[] {
  const blockMs = minutesToMs(blockMinutes);
  const blocks: number[] = [];
  for (let t = Math.floor(range.start / blockMs) * blockMs; t < range.end; t += blockMs) blocks.push(t);
  return blocks;
}

/** Splits a range into consecutive pieces no longer than `maxMs`, covering it exactly. */
export function splitRange(range: TimeRange, maxMs: number): TimeRange[] {
  const pieces: TimeRange[] = [];
  for (let start = range.start; start < range.end; start += maxMs) {
    pieces.push({ start, end: Math.min(start + maxMs, range.end) });
  }
  return pieces;
}
