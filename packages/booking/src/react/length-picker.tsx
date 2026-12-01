'use client';

import type { MeetingLength } from '../types/booking';

interface LengthPickerProps {
  readonly lengths: readonly MeetingLength[];
  readonly value: MeetingLength;
  readonly onChange: (length: MeetingLength) => void;
}

export function LengthPicker({ lengths, value, onChange }: LengthPickerProps) {
  return (
    <div role="radiogroup" aria-label="Meeting length" className="bk:inline-flex bk:rounded-lg bk:border bk:border-line bk:p-0.5">
      {lengths.map((length) => {
        const active = length === value;
        return (
          <button
            key={length}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(length)}
            className={`bk:rounded-md bk:px-3 bk:py-1 bk:font-mono bk:text-[13px] bk:transition-colors ${
              active ? 'bk:bg-raised-2 bk:text-fg' : 'bk:text-muted bk:hover:text-fg'
            }`}
          >
            {length} min
          </button>
        );
      })}
    </div>
  );
}
