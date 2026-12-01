'use client';

import { dayLabel } from '../core/calendar-grid.util';
import { formatTime } from '../core/format.util';

interface TimeListProps {
  readonly day: string;
  readonly starts: readonly number[];
  readonly timeZone: string;
  readonly onPick: (start: number) => void;
}

export function TimeList({ day, starts, timeZone, onPick }: TimeListProps) {
  return (
    <div className="bk:flex bk:min-h-0 bk:flex-col">
      <h2 className="bk:text-[15px] bk:font-medium bk:text-fg">{dayLabel(day)}</h2>
      <ul className="bk:mt-4 bk:flex bk:max-h-[360px] bk:flex-col bk:gap-2 bk:overflow-y-auto bk:pr-1">
        {starts.map((start) => (
          <li key={start}>
            <button
              type="button"
              onClick={() => onPick(start)}
              className="bk:w-full bk:rounded-lg bk:border bk:border-line bk:py-2.5 bk:font-mono bk:text-[13px] bk:text-fg bk:transition-colors bk:hover:border-accent bk:hover:text-accent"
            >
              {formatTime(start, timeZone)}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
