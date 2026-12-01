import { dayKey } from './format.util';

/** Slot starts (epoch ms) grouped by the visitor's local day, "YYYY-MM-DD". */
export function groupByDay(slots: readonly string[], timeZone: string): Map<string, number[]> {
  const days = new Map<string, number[]>();
  for (const slot of slots) {
    const start = Date.parse(slot);
    const key = dayKey(start, timeZone);
    const list = days.get(key);
    if (list) list.push(start);
    else days.set(key, [start]);
  }
  return days;
}

/** "YYYY-MM" of a "YYYY-MM-DD" day key. */
export function monthOf(day: string): string {
  return day.slice(0, 7);
}

export function shiftMonth(month: string, delta: number): string {
  const [year, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(year ?? 1970, (m ?? 1) - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** The month's day keys laid out Monday-first, with nulls padding the first week. */
export function monthGrid(month: string): (string | null)[] {
  const [year, m] = month.split('-').map(Number);
  const first = new Date(Date.UTC(year ?? 1970, (m ?? 1) - 1, 1));
  const daysInMonth = new Date(Date.UTC(year ?? 1970, m ?? 1, 0)).getUTCDate();
  const leading = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(`${month}-${String(day).padStart(2, '0')}`);
  return cells;
}

/** "December 2026". */
export function monthLabel(month: string): string {
  return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    Date.parse(`${month}-01T12:00:00Z`),
  );
}

/** "Monday 7 December". */
export function dayLabel(day: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    Date.parse(`${day}T12:00:00Z`),
  );
}
