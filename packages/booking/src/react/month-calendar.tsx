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
      <div className="bk:flex bk:items-center bk:justify-between">
        <h2 className="bk:text-[15px] bk:font-medium bk:text-fg">{monthLabel(month)}</h2>
        <div className="bk:flex bk:gap-1">
          <button
            type="button"
            aria-label="Previous month"
            disabled={!canGoBack}
            onClick={() => onMonthChange(shiftMonth(month, -1))}
            className="bk:grid bk:size-8 bk:place-items-center bk:rounded-lg bk:text-muted bk:transition-colors bk:hover:bg-raised-2 bk:hover:text-fg bk:disabled:pointer-events-none bk:disabled:opacity-30"
          >
            <ChevronLeft className="bk:size-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            aria-label="Next month"
            disabled={!canGoForward}
            onClick={() => onMonthChange(shiftMonth(month, 1))}
            className="bk:grid bk:size-8 bk:place-items-center bk:rounded-lg bk:text-muted bk:transition-colors bk:hover:bg-raised-2 bk:hover:text-fg bk:disabled:pointer-events-none bk:disabled:opacity-30"
          >
            <ChevronRight className="bk:size-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
      <div className="bk:mt-4 bk:grid bk:grid-cols-7 bk:gap-1 bk:text-center">
        {WEEKDAYS.map((d) => (
          <div key={d} className="bk:pb-2 bk:font-mono bk:text-[11px] bk:uppercase bk:tracking-wide bk:text-faint">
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
              className={`bk:relative bk:aspect-square bk:rounded-lg bk:text-[14px] bk:tabular-nums bk:transition-colors ${
                selected
                  ? 'bk:bg-accent bk:font-medium bk:text-accent-ink'
                  : available
                    ? 'bk:bg-accent/12 bk:font-medium bk:text-fg bk:hover:bg-accent/25'
                    : 'bk:text-faint'
              }`}
            >
              {dayNumber}
              {day === today ? (
                <span
                  aria-hidden
                  className={`bk:absolute bk:bottom-1.5 bk:left-1/2 bk:size-1 bk:-translate-x-1/2 bk:rounded-full ${selected ? 'bk:bg-accent-ink' : 'bk:bg-muted'}`}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
