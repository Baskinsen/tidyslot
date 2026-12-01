import { Clock3, Globe2, Video } from 'lucide-react';
import type { ReactNode } from 'react';
import type { PublicBookingConfig } from '../types/booking';

interface HostPanelProps {
  readonly config: PublicBookingConfig;
  /** Length picker, or the chosen length once a slot is picked. */
  readonly length: ReactNode;
  /** Time zone picker. */
  readonly timeZone: ReactNode;
  /** Extra rows shown after a slot is picked (date and time). */
  readonly children?: ReactNode;
}

/** Left column: who the call is with and what it is. */
export function HostPanel({ config, length, timeZone, children }: HostPanelProps) {
  const { host, meeting } = config;
  return (
    <div className="bk:flex bk:flex-col bk:gap-6 bk:border-b bk:border-line bk:p-6 bk:@2xl:border-b-0 bk:@2xl:border-r">
      <div className="bk:flex bk:items-center bk:gap-3">
        {host.avatarUrl ? (
          // A plain img keeps the widget framework-agnostic (no next/image dependency).
          <img src={host.avatarUrl} alt="" className="bk:size-11 bk:rounded-full bk:border bk:border-line bk:object-cover" />
        ) : (
          <span className="bk:grid bk:size-11 bk:place-items-center bk:rounded-full bk:border bk:border-line bk:bg-raised-2 bk:font-mono bk:text-[13px] bk:text-fg">
            {host.initials}
          </span>
        )}
        <div>
          <p className="bk:text-[15px] bk:font-medium bk:text-fg">{host.name}</p>
          {host.title ? <p className="bk:font-mono bk:text-[12px] bk:text-muted">{host.title}</p> : null}
        </div>
      </div>
      <div>
        <h1 className="bk:text-2xl bk:font-medium bk:tracking-tight bk:text-fg">{meeting.title}</h1>
        <p className="bk:mt-2 bk:text-[15px] bk:leading-relaxed bk:text-muted">{meeting.description}</p>
      </div>
      <ul className="bk:flex bk:flex-col bk:gap-4 bk:text-[14px] bk:text-muted">
        <li className="bk:flex bk:items-start bk:gap-3">
          <Clock3 className="bk:mt-1.5 bk:size-4 bk:shrink-0" strokeWidth={1.5} aria-hidden />
          <div className="bk:min-w-0 bk:flex-1">{length}</div>
        </li>
        <li className="bk:flex bk:items-center bk:gap-3">
          <Video className="bk:size-4 bk:shrink-0" strokeWidth={1.5} aria-hidden />
          <span>{meeting.locationLabel}</span>
        </li>
        <li className="bk:flex bk:items-start bk:gap-3">
          <Globe2 className="bk:mt-2 bk:size-4 bk:shrink-0" strokeWidth={1.5} aria-hidden />
          <div className="bk:min-w-0 bk:flex-1">{timeZone}</div>
        </li>
        {children}
      </ul>
    </div>
  );
}
