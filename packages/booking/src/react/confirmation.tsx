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
    <div className="bk:flex bk:animate-pop bk:flex-col bk:items-center bk:px-6 bk:py-14 bk:text-center">
      <span className="bk:grid bk:size-12 bk:place-items-center bk:rounded-full bk:border bk:border-line bk:bg-raised-2 bk:text-live">
        <CalendarCheck2 className="bk:size-5" strokeWidth={1.5} aria-hidden />
      </span>
      <h1 className="bk:mt-5 bk:text-2xl bk:font-medium bk:tracking-tight bk:text-fg">You&apos;re booked</h1>
      <p className="bk:mt-2 bk:max-w-[440px] bk:text-[15px] bk:leading-relaxed bk:text-muted">
        A calendar invite with the meeting link is on its way to <span className="bk:text-fg">{email}</span>.
      </p>
      <dl className="bk:mt-8 bk:w-full bk:max-w-[440px] bk:divide-y bk:divide-line bk:rounded-xl bk:border bk:border-line bk:text-left bk:text-[14px]">
        <div className="bk:flex bk:gap-4 bk:px-4 bk:py-3">
          <dt className="bk:w-16 bk:shrink-0 bk:font-mono bk:text-[12px] bk:leading-6 bk:text-faint">what</dt>
          <dd className="bk:text-fg">
            {minutes} min call with {host.name}
            <span className="bk:block bk:text-muted">{meeting.locationLabel}</span>
          </dd>
        </div>
        <div className="bk:flex bk:gap-4 bk:px-4 bk:py-3">
          <dt className="bk:w-16 bk:shrink-0 bk:font-mono bk:text-[12px] bk:leading-6 bk:text-faint">when</dt>
          <dd className="bk:text-fg">
            {formatRange(range, timeZone)}
            <span className="bk:block bk:text-muted">{timeZoneLabel(timeZone, range.start)}</span>
          </dd>
        </div>
        <div className="bk:flex bk:gap-4 bk:px-4 bk:py-3">
          <dt className="bk:w-16 bk:shrink-0 bk:font-mono bk:text-[12px] bk:leading-6 bk:text-faint">where</dt>
          <dd className="bk:min-w-0 bk:break-all">
            <a
              href={booking.meetingUrl}
              target="_blank"
              rel="noreferrer"
              className="bk:inline-flex bk:items-start bk:gap-1.5 bk:text-fg bk:underline bk:decoration-line-strong bk:underline-offset-4 bk:transition-colors bk:hover:text-accent bk:hover:decoration-accent"
            >
              <Video className="bk:mt-1 bk:size-3.5 bk:shrink-0" strokeWidth={1.5} aria-hidden />
              {booking.meetingUrl}
            </a>
          </dd>
        </div>
      </dl>
      <a
        href={icsUrl(endpoint, booking.eventId)}
        className="bk:mt-6 bk:inline-flex bk:items-center bk:gap-2 bk:rounded-lg bk:bg-accent bk:px-4 bk:py-2.5 bk:font-mono bk:text-[14px] bk:font-medium bk:text-accent-ink bk:transition-opacity bk:hover:opacity-90"
      >
        <CalendarPlus className="bk:size-4" strokeWidth={1.5} aria-hidden /> Add to Apple Calendar
      </a>
      <p className="bk:mt-3 bk:max-w-[400px] bk:text-[13px] bk:leading-relaxed bk:text-muted">
        <span className="bk:text-fg">Google Calendar?</span> It&apos;s added automatically from the invite, so
        there&apos;s nothing to do. <span className="bk:text-fg">Apple Calendar or Outlook?</span> Use the button
        above.
      </p>
      {host.website ? (
        <a href={host.website.url} className="bk:mt-4 bk:font-mono bk:text-[13px] bk:text-muted bk:transition-colors bk:hover:text-fg">
          back to {host.website.label}
        </a>
      ) : null}
    </div>
  );
}
