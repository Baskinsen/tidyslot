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
    <div className="ts:flex ts:min-h-0 ts:flex-col">
      <h2 className="ts:text-[15px] ts:font-medium ts:text-fg">{dayLabel(day)}</h2>
      <ul className="ts:mt-4 ts:flex ts:max-h-[360px] ts:flex-col ts:gap-2 ts:overflow-y-auto ts:pr-1">
        {starts.map((start) => (
          <li key={start}>
            <button
              type="button"
              onClick={() => onPick(start)}
              className="ts:w-full ts:rounded-lg ts:border ts:border-line ts:py-2.5 ts:font-mono ts:text-[13px] ts:text-fg ts:transition-colors ts:hover:border-accent ts:hover:text-accent"
            >
              {formatTime(start, timeZone)}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
