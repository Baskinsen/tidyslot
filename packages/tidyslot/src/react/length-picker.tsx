'use client';

import type { MeetingLength } from '../types/booking';

interface LengthPickerProps {
  readonly lengths: readonly MeetingLength[];
  readonly value: MeetingLength;
  readonly onChange: (length: MeetingLength) => void;
}

export function LengthPicker({ lengths, value, onChange }: LengthPickerProps) {
  return (
    <div role="radiogroup" aria-label="Meeting length" className="ts:inline-flex ts:rounded-lg ts:border ts:border-line ts:p-0.5">
      {lengths.map((length) => {
        const active = length === value;
        return (
          <button
            key={length}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(length)}
            className={`ts:rounded-md ts:px-3 ts:py-1 ts:font-mono ts:text-[13px] ts:transition-colors ${
              active ? 'ts:bg-raised-2 ts:text-fg' : 'ts:text-muted ts:hover:text-fg'
            }`}
          >
            {length} min
          </button>
        );
      })}
    </div>
  );
}
