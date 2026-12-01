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
    <div className="ts:flex ts:flex-col ts:gap-6 ts:border-b ts:border-line ts:p-6 ts:@2xl:border-b-0 ts:@2xl:border-r">
      <div className="ts:flex ts:items-center ts:gap-3">
        {host.avatarUrl ? (
          // A plain img keeps the widget framework-agnostic (no next/image dependency).
          <img src={host.avatarUrl} alt="" className="ts:size-11 ts:rounded-full ts:border ts:border-line ts:object-cover" />
        ) : (
          <span className="ts:grid ts:size-11 ts:place-items-center ts:rounded-full ts:border ts:border-line ts:bg-raised-2 ts:font-mono ts:text-[13px] ts:text-fg">
            {host.initials}
          </span>
        )}
        <div>
          <p className="ts:text-[15px] ts:font-medium ts:text-fg">{host.name}</p>
          {host.title ? <p className="ts:font-mono ts:text-[12px] ts:text-muted">{host.title}</p> : null}
        </div>
      </div>
      <div>
        <h1 className="ts:text-2xl ts:font-medium ts:tracking-tight ts:text-fg">{meeting.title}</h1>
        <p className="ts:mt-2 ts:text-[15px] ts:leading-relaxed ts:text-muted">{meeting.description}</p>
      </div>
      <ul className="ts:flex ts:flex-col ts:gap-4 ts:text-[14px] ts:text-muted">
        <li className="ts:flex ts:items-start ts:gap-3">
          <Clock3 className="ts:mt-1.5 ts:size-4 ts:shrink-0" strokeWidth={1.5} aria-hidden />
          <div className="ts:min-w-0 ts:flex-1">{length}</div>
        </li>
        <li className="ts:flex ts:items-center ts:gap-3">
          <Video className="ts:size-4 ts:shrink-0" strokeWidth={1.5} aria-hidden />
          <span>{meeting.locationLabel}</span>
        </li>
        <li className="ts:flex ts:items-start ts:gap-3">
          <Globe2 className="ts:mt-2 ts:size-4 ts:shrink-0" strokeWidth={1.5} aria-hidden />
          <div className="ts:min-w-0 ts:flex-1">{timeZone}</div>
        </li>
        {children}
      </ul>
    </div>
  );
}
