import { CalendarCheck2, CalendarPlus, Clock4, Globe2, Lock, Paintbrush, Plug, ShieldCheck } from 'lucide-react';
import type { Feature, FaqItem, QuickstartStep } from '@/types/content';

export const FEATURES: readonly Feature[] = [
  {
    icon: CalendarCheck2,
    title: 'Your calendar is the database',
    body: 'Free times come from Google Calendar free/busy, and each booking becomes an event with a Google Meet link. Nothing else to run except a small Redis for locks.',
  },
  {
    icon: Lock,
    title: 'No double booking',
    body: 'Every booking claims its time atomically before checking your calendar again, so two people clicking the same slot at once can’t both get it.',
  },
  {
    icon: Globe2,
    title: 'Every visitor’s time zone',
    body: 'Write your hours in your own zone. Visitors see free times in theirs, and can switch zones if they’re travelling.',
  },
  {
    icon: CalendarPlus,
    title: 'Apple Calendar and Outlook',
    body: 'Google users get the invite in their calendar automatically. Everyone else gets an Add to calendar button that opens Apple Calendar on iPhone and Mac.',
  },
  {
    icon: Paintbrush,
    title: 'Styles that can’t leak',
    body: 'Every class is prefixed and there’s no global reset. The widget sizes to its container, and colours and fonts are CSS variables you can override.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe by default',
    body: 'Validated input, per-IP rate limits, a honeypot for bots, and your email and secrets never reach the browser.',
  },
  {
    icon: Plug,
    title: 'Works with any framework',
    body: 'The server side is plain Web Request and Response handlers: Next.js route handlers, Remix, Hono, or anything else on Node.',
  },
  {
    icon: Clock4,
    title: 'Your rules',
    body: 'Several ranges per day, meeting lengths, minimum notice, how far ahead people can book, and rate limits, all in one typed config object.',
  },
];

export const QUICKSTART: readonly QuickstartStep[] = [
  {
    title: 'Describe your hours',
    file: 'lib/booking.ts',
    lang: 'ts',
    code: `import { createBooking, googleCalendar, upstashStore } from 'tidyslot/server';
import { Redis } from '@upstash/redis';

export const booking = createBooking({
  host: { name: 'Ada Lovelace', email: 'ada@example.com', timeZone: 'Europe/London' },
  meeting: { lengths: [15, 30] },
  availability: {
    weekly: { mon: ['09:00-12:00', '14:00-17:00'], fri: ['14:00-16:00'] },
  },
  calendar: googleCalendar({
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN!,
  }),
  store: upstashStore(Redis.fromEnv()),
});`,
  },
  {
    title: 'Mount the API',
    file: 'app/api/booking/[...path]/route.ts',
    lang: 'ts',
    code: `import { connection } from 'next/server';
import { booking } from '@/lib/booking';

export async function GET(request: Request) {
  await connection();
  return booking.GET(request);
}

export const POST = booking.POST;`,
  },
  {
    title: 'Drop in the widget',
    file: 'app/book/page.tsx',
    lang: 'tsx',
    code: `import { BookingWidget } from 'tidyslot/react';
import 'tidyslot/styles.css';
import { booking } from '@/lib/booking';

export default function BookPage() {
  return <BookingWidget endpoint="/api/booking" config={booking.publicConfig} theme="system" />;
}`,
  },
];

export const FLOW_STEPS: readonly { title: string; body: string }[] = [
  { title: 'Visitor picks a time', body: 'The widget shows free slots from your weekly hours minus your Google free/busy.' },
  { title: 'Slot is claimed', body: 'Each 5-minute block the call covers is locked in Redis with SET NX. A second request for the same time stops here with 409.' },
  { title: 'Calendar re-checked', body: 'Free/busy is read again, to catch anything you booked elsewhere in the meantime.' },
  { title: 'Event created', body: 'Google Calendar creates the event with a Meet link and emails the visitor the invite. You get a heads-up from your Gmail.' },
];

export const FAQ: readonly FaqItem[] = [
  {
    q: 'Do visitors need a Google account?',
    a: 'No. They type a name and email. The invite is a standard calendar email, and the confirmation screen has an .ics button for Apple Calendar and Outlook.',
  },
  {
    q: 'What does it cost to run?',
    a: 'Google Calendar and Gmail APIs are free at this scale, Upstash Redis has a free tier, and it runs on Vercel’s free plan. There’s no database to pay for.',
  },
  {
    q: 'How is it different from Cal.com?',
    a: 'Cal.com is a full scheduling platform with accounts, teams and integrations. Tidyslot is one host, one calendar and a widget you own, inside your own app, with no separate service to run.',
  },
  {
    q: 'Can the host use iCloud or Outlook instead of Google?',
    a: 'Not yet: the host’s calendar has to be Google. Visitors can use any calendar. The calendar is a small interface, so other providers can be added as adapters.',
  },
  {
    q: 'How do I connect my calendar?',
    a: 'Create a Google Cloud OAuth client once (the README walks through it in about ten minutes), then run npx tidyslot-google-auth to sign in. Visitors never see Google sign-in.',
  },
];
