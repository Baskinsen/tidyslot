import 'server-only';
import { createBooking, memoryStore } from 'tidyslot/server';
import { SITE } from '@/constants/site';
import { DemoCalendarGateway } from '@/server/demo-calendar.gateway';

/** The sandboxed booking API behind the landing page demo: a pretend host on a pretend calendar. */
export const demoBooking = createBooking({
  host: {
    name: 'Sam Rivera',
    email: 'sam@example.com',
    timeZone: 'Europe/London',
    title: 'Demo host · not a real person',
    website: { url: SITE.url, label: 'tidyslot.ayooluwa.me' },
  },
  meeting: {
    title: 'Book a call',
    description: 'This is the Tidyslot demo. Pick any time: nothing is booked and no emails are sent.',
    lengths: [15, 30, 45],
    defaultLength: 30,
  },
  availability: {
    weekly: {
      mon: ['09:00-12:00', '13:00-17:00'],
      tue: ['09:00-12:00', '13:00-17:00'],
      wed: ['09:00-12:00', '13:00-17:00'],
      thu: ['09:00-12:00', '13:00-17:00'],
      fri: ['09:00-12:00', '13:00-15:00'],
    },
    minNoticeHours: 2,
    horizonDays: 30,
  },
  calendar: { calendar: new DemoCalendarGateway() },
  store: memoryStore(),
  notifyHost: false,
  rateLimit: { bookings: [{ windowSeconds: 3600, max: 20 }] },
  // Quiet logs: the demo is expected to see invalid and repeated requests.
  logger: { info: () => undefined, warn: () => undefined, error: (context, message) => console.error(message, context) },
});
