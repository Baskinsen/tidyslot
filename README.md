# Tidyslot

Self-hosted booking for your own site, a small alternative to Cal.com. [tidyslot.ayooluwa.me](https://tidyslot.ayooluwa.me) has a live demo. Visitors pick a meeting
length and a free time **in their own time zone**, enter their name and email, and the call is
booked instantly on **your Google Calendar** with a **Google Meet** link. Google emails them the
invite, and you get a heads-up from your own Gmail.

- Server handlers built on Web `Request`/`Response`: Next.js route handlers, Remix, Hono and others
- `<BookingWidget />` for React 18/19, with styles that can't leak into your site
- Server-side double-booking protection and per-IP rate limiting
- No database: your calendar is the record. Redis (e.g. Upstash's free tier) holds locks and counters.

## Install

```bash
pnpm add tidyslot @upstash/redis
```

## 1. Create the API (Next.js App Router)

```ts
// lib/booking.ts
import { createBooking, googleCalendar, upstashStore } from 'tidyslot/server';
import { Redis } from '@upstash/redis';

export const booking = createBooking({
  host: {
    name: 'Ada Lovelace',
    email: process.env.HOST_EMAIL!,          // where booking notifications go
    timeZone: 'Europe/London',               // the zone your hours are written in
    title: 'Engineer',                       // optional
    website: { url: 'https://ada.dev' },     // optional "back to" link
  },
  meeting: { lengths: [15, 30], defaultLength: 30 },
  availability: {
    weekly: {
      mon: ['09:00-12:00', '14:00-17:00'],
      wed: ['09:00-12:00'],
      fri: ['14:00-16:00'],
    },
    minNoticeHours: 12,                      // default 12
    horizonDays: 60,                         // how far ahead; default 21, up to 365
  },
  calendar: googleCalendar({
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN!,
  }),
  store: upstashStore(Redis.fromEnv()),
});
```

```ts
// app/api/booking/[...path]/route.ts
import { connection } from 'next/server';
import { booking } from '@/lib/booking';

export async function GET(request: Request) {
  await connection(); // free times change by the minute: never prerender
  return booking.GET(request);
}

export const POST = booking.POST;
```

`createBooking()` checks your options when the module loads and throws one `BookingConfigError`
that lists every problem.

## 2. Add the widget

```tsx
// app/book/page.tsx
import { BookingWidget } from 'tidyslot/react';
import 'tidyslot/styles.css';
import { booking } from '@/lib/booking';

export default function BookPage() {
  return <BookingWidget endpoint="/api/booking" config={booking.publicConfig} theme="system" />;
}
```

`config` is optional. Without it, the widget fetches `{endpoint}/config` itself. That's useful
when the widget runs on a different page or app from the API.

| Prop | Default | |
| --- | --- | --- |
| `endpoint` | `"/api/booking"` | Where the route handlers are mounted |
| `config` | fetched | `booking.publicConfig`, to render without a request |
| `theme` | `"dark"` | `"dark"`, `"light"` or `"system"` |
| `className` | | Added to the root element |

### Styling

Every class is prefixed (`ts:`) and there's no global reset, so the stylesheet can't restyle your
page. The layout uses container queries, so it fits the space you give it. Retheme with CSS
variables on `.ts-root`:

```css
.ts-root {
  --ts-accent: #2563eb;      /* buttons, selected day */
  --ts-accent-ink: #fff;     /* text on the accent */
  --ts-sans: var(--font-inter), sans-serif;
  --ts-mono: var(--font-jetbrains), monospace;
}
.ts-root[data-ts-theme="light"] { --ts-accent: #1d4ed8; }
```

Tokens: `--ts-bg`, `--ts-raised`, `--ts-raised-2`, `--ts-line`, `--ts-line-strong`, `--ts-fg`,
`--ts-muted`, `--ts-faint`, `--ts-accent`, `--ts-accent-ink`, `--ts-live`, `--ts-danger`,
`--ts-sans`, `--ts-mono`.

## 3. Connect Google Calendar (once, about 10 minutes)

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project and enable
   the **Google Calendar API** and **Gmail API**.
2. **Google Auth Platform → Branding**: app name and support email; add your home page, privacy
   link and domain. **Audience**: *External*, then **Publish app**. In *Testing* mode, tokens
   expire after 7 days. You don't need Google's verification as the only account that signs in.
3. **Data access**: add `calendar.events`, `calendar.freebusy` and `gmail.send`.
4. **Clients → Create client → Desktop app**. Put the ID and secret in `.env.local` as
   `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
5. Run `npx tidyslot-google-auth`. Sign in, choose *Advanced → Go to (your app)* on the
   "unverified app" screen, and allow access. The refresh token is saved to `.env.local` as
   `GOOGLE_REFRESH_TOKEN`.

Visitors never see Google sign-in. Only you connect your account, and only once.

Don't want the Gmail heads-up? Use `googleCalendar({ ..., sendHostEmail: false })` and
`npx tidyslot-google-auth --no-gmail`.

## API

| Request | Response |
| --- | --- |
| `GET {endpoint}/config` | Public host and meeting settings (never your email or secrets) |
| `GET {endpoint}/slots?length=30` | `{ slots: string[] }`: free starts in UTC |
| `POST {endpoint}/bookings` | `201` with `{ start, end, meetingUrl, eventId, icalUid }`, or `409` taken, `422` invalid, `429` rate-limited |
| `GET {endpoint}/ics?event=ID` | The booked event as an `.ics` file. Behind the widget's "Add to calendar" button; iOS and macOS Safari open it in Apple Calendar |

Body for `POST /bookings`: `{ start, length, name, email, note, timeZone }`.

## Options

| Option | Default | |
| --- | --- | --- |
| `host.name`, `host.email`, `host.timeZone` | required | |
| `host.title`, `host.initials`, `host.avatarUrl`, `host.website` | | Shown in the widget |
| `meeting.title` / `meeting.description` | "Book a call" | |
| `meeting.lengths` / `meeting.defaultLength` | `[30]` | Minutes, multiples of 5 |
| `availability.weekly` | required | `{ mon: ['09:00-17:00'], … }` in host time |
| `availability.minNoticeHours` / `horizonDays` | 12 / 21 | `horizonDays` up to 365. The widget's month arrows span today's month to the last free day |
| `calendar` | required | `googleCalendar({...})`, or `memoryCalendar()` for local dev |
| `store` | `memoryStore()` | Use `upstashStore(redis)` on serverless hosts |
| `notifyHost` | `true` | Email the host about each booking |
| `rateLimit.bookings` / `rateLimit.slots` | 5/hour + 15/day, 30/min | Per client |
| `clientKey` | first `x-forwarded-for` | How clients are told apart for rate limits |
| `logger` | JSON to console | Anything with `info/warn/error(context, message)`, e.g. pino |

## Apple Calendar and other calendars

Visitors don't need Google. Google's invite email carries a standard `.ics`, which Apple Mail and
Calendar on Mac and iPhone open directly. The confirmation screen also has an **Add to calendar
(.ics)** button. It's a real link to `{endpoint}/ics`, so Safari on iOS shows Apple Calendar's "Add
To Calendar" sheet. The file uses the same UID as Google's invite, so calendars treat the two as
one event, not duplicates. The endpoint only serves events this library created: they carry a
private marker, so the host's other events are never exposed.

## How double booking is prevented

Each booking claims every 5-minute block it covers with `SET NX` in the shared store, so only one
of two simultaneous requests can win. The server then re-checks Google free/busy (to catch
anything booked elsewhere) before creating the event. Claims expire after 15 minutes, by which
point the calendar event is the record. Cancelling the event in Google Calendar frees the time.

## Runtime

Node.js 20.12+ (uses `fetch`, `crypto.randomUUID`, `Buffer`). Not the Edge runtime.

## This repository

| Folder | What it is |
| --- | --- |
| [`packages/tidyslot`](packages/tidyslot) | The `tidyslot` npm package |
| [`apps/landing`](apps/landing) | [tidyslot.ayooluwa.me](https://tidyslot.ayooluwa.me), with a live sandboxed demo |

```bash
pnpm install
pnpm test      # library tests
pnpm build     # library, then the landing page
pnpm dev       # landing page on localhost, using the local library
```

Real-world example: [book.ayooluwa.me](https://book.ayooluwa.me) ([source](https://github.com/Baskinsen/booking)).

## License

MIT © Ayooluwa Babalola
