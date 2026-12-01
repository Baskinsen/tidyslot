'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { monthGrid, monthLabel, shiftMonth } from '../core/calendar-grid.util';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface MonthCalendarProps {
  readonly month: string;
  readonly firstMonth: string;
  readonly lastMonth: string;
  readonly availableDays: ReadonlySet<string>;
  readonly selectedDay: string | null;
  readonly today: string;
  readonly onMonthChange: (month: string) => void;
  readonly onSelectDay: (day: string) => void;
}

export function MonthCalendar({
  month,
  firstMonth,
  lastMonth,
  availableDays,
  selectedDay,
  today,
  onMonthChange,
  onSelectDay,
}: MonthCalendarProps) {
  const cells = monthGrid(month);
  const canGoBack = month > firstMonth;
  const canGoForward = month < lastMonth;

  return (
    <div>
      <div className="ts:flex ts:items-center ts:justify-between">
        <h2 className="ts:text-[15px] ts:font-medium ts:text-fg">{monthLabel(month)}</h2>
        <div className="ts:flex ts:gap-1">
          <button
            type="button"
            aria-label="Previous month"
            disabled={!canGoBack}
            onClick={() => onMonthChange(shiftMonth(month, -1))}
            className="ts:grid ts:size-8 ts:place-items-center ts:rounded-lg ts:text-muted ts:transition-colors ts:hover:bg-raised-2 ts:hover:text-fg ts:disabled:pointer-events-none ts:disabled:opacity-30"
          >
            <ChevronLeft className="ts:size-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            aria-label="Next month"
            disabled={!canGoForward}
            onClick={() => onMonthChange(shiftMonth(month, 1))}
            className="ts:grid ts:size-8 ts:place-items-center ts:rounded-lg ts:text-muted ts:transition-colors ts:hover:bg-raised-2 ts:hover:text-fg ts:disabled:pointer-events-none ts:disabled:opacity-30"
          >
            <ChevronRight className="ts:size-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
      <div className="ts:mt-4 ts:grid ts:grid-cols-7 ts:gap-1 ts:text-center">
        {WEEKDAYS.map((d) => (
          <div key={d} className="ts:pb-2 ts:font-mono ts:text-[11px] ts:uppercase ts:tracking-wide ts:text-faint">
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`pad-${i}`} />;
          const available = availableDays.has(day);
          const selected = day === selectedDay;
          const dayNumber = Number(day.slice(8));
          return (
            <button
              key={day}
              type="button"
              disabled={!available}
              aria-pressed={selected}
              aria-label={`${day}${available ? ', has free times' : ''}`}
              onClick={() => onSelectDay(day)}
              className={`ts:relative ts:aspect-square ts:rounded-lg ts:text-[14px] ts:tabular-nums ts:transition-colors ${
                selected
                  ? 'ts:bg-accent ts:font-medium ts:text-accent-ink'
                  : available
                    ? 'ts:bg-accent/12 ts:font-medium ts:text-fg ts:hover:bg-accent/25'
                    : 'ts:text-faint'
              }`}
            >
              {dayNumber}
              {day === today ? (
                <span
                  aria-hidden
                  className={`ts:absolute ts:bottom-1.5 ts:left-1/2 ts:size-1 ts:-translate-x-1/2 ts:rounded-full ${selected ? 'ts:bg-accent-ink' : 'ts:bg-muted'}`}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
