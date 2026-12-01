import { CalendarCheck2, CalendarPlus, Video } from 'lucide-react';
import { icsUrl } from './api-client';
import { formatRange, timeZoneLabel } from '../core/format.util';
import type { ConfirmedBooking, PublicBookingConfig } from '../types/booking';

interface ConfirmationProps {
  readonly endpoint: string;
  readonly config: PublicBookingConfig;
  readonly booking: ConfirmedBooking;
  readonly email: string;
  readonly timeZone: string;
}

export function Confirmation({ endpoint, config, booking, email, timeZone }: ConfirmationProps) {
  const { host, meeting } = config;
  const range = { start: Date.parse(booking.start), end: Date.parse(booking.end) };
  const minutes = Math.round((range.end - range.start) / 60_000);
  return (
    <div className="ts:flex ts:animate-pop ts:flex-col ts:items-center ts:px-6 ts:py-14 ts:text-center">
      <span className="ts:grid ts:size-12 ts:place-items-center ts:rounded-full ts:border ts:border-line ts:bg-raised-2 ts:text-live">
        <CalendarCheck2 className="ts:size-5" strokeWidth={1.5} aria-hidden />
      </span>
      <h1 className="ts:mt-5 ts:text-2xl ts:font-medium ts:tracking-tight ts:text-fg">You&apos;re booked</h1>
      <p className="ts:mt-2 ts:max-w-[440px] ts:text-[15px] ts:leading-relaxed ts:text-muted">
        A calendar invite with the meeting link is on its way to <span className="ts:text-fg">{email}</span>.
      </p>
      <dl className="ts:mt-8 ts:w-full ts:max-w-[440px] ts:divide-y ts:divide-line ts:rounded-xl ts:border ts:border-line ts:text-left ts:text-[14px]">
        <div className="ts:flex ts:gap-4 ts:px-4 ts:py-3">
          <dt className="ts:w-16 ts:shrink-0 ts:font-mono ts:text-[12px] ts:leading-6 ts:text-faint">what</dt>
          <dd className="ts:text-fg">
            {minutes} min call with {host.name}
            <span className="ts:block ts:text-muted">{meeting.locationLabel}</span>
          </dd>
        </div>
        <div className="ts:flex ts:gap-4 ts:px-4 ts:py-3">
          <dt className="ts:w-16 ts:shrink-0 ts:font-mono ts:text-[12px] ts:leading-6 ts:text-faint">when</dt>
          <dd className="ts:text-fg">
            {formatRange(range, timeZone)}
            <span className="ts:block ts:text-muted">{timeZoneLabel(timeZone, range.start)}</span>
          </dd>
        </div>
        <div className="ts:flex ts:gap-4 ts:px-4 ts:py-3">
          <dt className="ts:w-16 ts:shrink-0 ts:font-mono ts:text-[12px] ts:leading-6 ts:text-faint">where</dt>
          <dd className="ts:min-w-0 ts:break-all">
            <a
              href={booking.meetingUrl}
              target="_blank"
              rel="noreferrer"
              className="ts:inline-flex ts:items-start ts:gap-1.5 ts:text-fg ts:underline ts:decoration-line-strong ts:underline-offset-4 ts:transition-colors ts:hover:text-accent ts:hover:decoration-accent"
            >
              <Video className="ts:mt-1 ts:size-3.5 ts:shrink-0" strokeWidth={1.5} aria-hidden />
              {booking.meetingUrl}
            </a>
          </dd>
        </div>
      </dl>
      <a
        href={icsUrl(endpoint, booking.eventId)}
        className="ts:mt-6 ts:inline-flex ts:items-center ts:gap-2 ts:rounded-lg ts:bg-accent ts:px-4 ts:py-2.5 ts:font-mono ts:text-[14px] ts:font-medium ts:text-accent-ink ts:transition-opacity ts:hover:opacity-90"
      >
        <CalendarPlus className="ts:size-4" strokeWidth={1.5} aria-hidden /> Add to Apple Calendar
      </a>
      <p className="ts:mt-3 ts:max-w-[400px] ts:text-[13px] ts:leading-relaxed ts:text-muted">
        <span className="ts:text-fg">Google Calendar?</span> It&apos;s added automatically from the invite, so
        there&apos;s nothing to do. <span className="ts:text-fg">Apple Calendar or Outlook?</span> Use the button
        above.
      </p>
      {host.website ? (
        <a href={host.website.url} className="ts:mt-4 ts:font-mono ts:text-[13px] ts:text-muted ts:transition-colors ts:hover:text-fg">
          back to {host.website.label}
        </a>
      ) : null}
    </div>
  );
}
