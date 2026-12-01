'use client';

import { ChevronDown } from 'lucide-react';
import { useMemo } from 'react';
import { timeZoneLabel } from '../core/format.util';

interface TimeZoneSelectProps {
  readonly value: string;
  readonly onChange: (timeZone: string) => void;
}

export function TimeZoneSelect({ value, onChange }: TimeZoneSelectProps) {
  const zones = useMemo(() => {
    const all = Intl.supportedValuesOf('timeZone');
    return all.includes(value) ? all : [value, ...all];
  }, [value]);

  return (
    <label className="bk:relative bk:block">
      <span className="bk:sr-only">Your time zone</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="bk:w-full bk:cursor-pointer bk:appearance-none bk:truncate bk:rounded-lg bk:border bk:border-line bk:bg-transparent bk:py-1.5 bk:pl-2.5 bk:pr-8 bk:text-[14px] bk:text-fg bk:transition-colors bk:hover:border-line-strong"
      >
        {zones.map((zone) => (
          <option key={zone} value={zone} className="bk:bg-raised bk:text-fg">
            {timeZoneLabel(zone)}
          </option>
        ))}
      </select>
      <ChevronDown
        className="bk:pointer-events-none bk:absolute bk:right-2.5 bk:top-1/2 bk:size-4 bk:-translate-y-1/2 bk:text-muted"
        strokeWidth={1.5}
        aria-hidden
      />
    </label>
  );
}
