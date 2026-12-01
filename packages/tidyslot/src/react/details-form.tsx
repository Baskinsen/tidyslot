'use client';

import { ArrowLeft, LoaderCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { PublicBookingConfig } from '../types/booking';
import type { BookingFormValues, SubmitState } from '../types/ui';

interface DetailsFormProps {
  readonly limits: PublicBookingConfig['limits'];
  readonly submit: SubmitState;
  readonly onBack: () => void;
  readonly onSubmit: (values: BookingFormValues) => void;
}

const inputClass =
  'w-full rounded-lg border border-line bg-transparent px-3 py-2 text-[15px] text-fg placeholder:text-faint transition-colors hover:border-line-strong focus:border-accent focus:outline-none';

export function DetailsForm({ limits, submit, onBack, onSubmit }: DetailsFormProps) {
  const [values, setValues] = useState<BookingFormValues>({ name: '', email: '', note: '', website: '' });
  const busy = submit.status === 'submitting';

  function update(field: keyof BookingFormValues, value: string): void {
    setValues((v) => ({ ...v, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!busy) onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit} className="ts:flex ts:animate-pop ts:flex-col ts:gap-5" noValidate={false}>
      <button
        type="button"
        onClick={onBack}
        className="ts:inline-flex ts:w-fit ts:items-center ts:gap-1.5 ts:font-mono ts:text-[13px] ts:text-muted ts:transition-colors ts:hover:text-fg"
      >
        <ArrowLeft className="ts:size-3.5" strokeWidth={1.5} /> pick another time
      </button>

      <label className="ts:flex ts:flex-col ts:gap-1.5">
        <span className="ts:text-[14px] ts:text-muted">Your name</span>
        <input
          required
          autoComplete="name"
          maxLength={limits.name}
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="ts:flex ts:flex-col ts:gap-1.5">
        <span className="ts:text-[14px] ts:text-muted">Email</span>
        <input
          required
          type="email"
          autoComplete="email"
          maxLength={limits.email}
          value={values.email}
          onChange={(e) => update('email', e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="ts:flex ts:flex-col ts:gap-1.5">
        <span className="ts:text-[14px] ts:text-muted">
          What would you like to talk about? <span className="ts:text-faint">(optional)</span>
        </span>
        <textarea
          rows={4}
          maxLength={limits.note}
          value={values.note}
          onChange={(e) => update('note', e.target.value)}
          className={`${inputClass} ts:resize-y`}
          placeholder="A line or two of context helps me prepare."
        />
      </label>
      {/* Honeypot: hidden from people and screen readers; bots tend to fill it. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        value={values.website}
        onChange={(e) => update('website', e.target.value)}
        className="ts:absolute ts:-left-[9999px] ts:size-px ts:opacity-0"
      />

      {submit.status === 'error' ? (
        <p role="alert" className="ts:rounded-lg ts:border ts:border-danger/40 ts:px-3 ts:py-2 ts:text-[14px] ts:text-danger">
          {submit.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="ts:inline-flex ts:items-center ts:justify-center ts:gap-2 ts:rounded-lg ts:bg-accent ts:px-4 ts:py-2.5 ts:font-mono ts:text-[14px] ts:font-medium ts:text-accent-ink ts:transition-opacity ts:hover:opacity-90 ts:disabled:opacity-60"
      >
        {busy ? <LoaderCircle className="ts:size-4 ts:animate-spin" strokeWidth={2} aria-hidden /> : null}
        {busy ? 'Booking…' : 'Confirm booking'}
      </button>
    </form>
  );
}
