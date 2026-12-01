import { memoryCalendar } from '../../src/server/providers';
import type { BookingOptions } from '../../src/types/options';

/** A host in Lagos taking calls on weekday evenings and Saturday mornings, as in the reference app. */
export function lagosOptions(overrides: Partial<BookingOptions> = {}): BookingOptions {
  return {
    host: { name: 'Ada Host', email: 'host@example.com', timeZone: 'Africa/Lagos' },
    meeting: { lengths: [15, 30], defaultLength: 30 },
    availability: {
      weekly: {
        mon: ['19:00-21:00'],
        tue: ['19:00-21:00'],
        wed: ['19:00-21:00'],
        thu: ['19:00-21:00'],
        fri: ['19:00-21:00'],
        sat: ['10:00-14:00'],
      },
    },
    calendar: memoryCalendar(),
    ...overrides,
  };
}
