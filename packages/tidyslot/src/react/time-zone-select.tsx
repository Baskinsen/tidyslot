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
    <label className="ts:relative ts:block">
      <span className="ts:sr-only">Your time zone</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="ts:w-full ts:cursor-pointer ts:appearance-none ts:truncate ts:rounded-lg ts:border ts:border-line ts:bg-transparent ts:py-1.5 ts:pl-2.5 ts:pr-8 ts:text-[14px] ts:text-fg ts:transition-colors ts:hover:border-line-strong"
      >
        {zones.map((zone) => (
          <option key={zone} value={zone} className="ts:bg-raised ts:text-fg">
            {timeZoneLabel(zone)}
          </option>
        ))}
      </select>
      <ChevronDown
        className="ts:pointer-events-none ts:absolute ts:right-2.5 ts:top-1/2 ts:size-4 ts:-translate-y-1/2 ts:text-muted"
        strokeWidth={1.5}
        aria-hidden
      />
    </label>
  );
}
