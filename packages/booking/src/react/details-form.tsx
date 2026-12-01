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
    <form onSubmit={handleSubmit} className="bk:flex bk:animate-pop bk:flex-col bk:gap-5" noValidate={false}>
      <button
        type="button"
        onClick={onBack}
        className="bk:inline-flex bk:w-fit bk:items-center bk:gap-1.5 bk:font-mono bk:text-[13px] bk:text-muted bk:transition-colors bk:hover:text-fg"
      >
        <ArrowLeft className="bk:size-3.5" strokeWidth={1.5} /> pick another time
      </button>

      <label className="bk:flex bk:flex-col bk:gap-1.5">
        <span className="bk:text-[14px] bk:text-muted">Your name</span>
        <input
          required
          autoComplete="name"
          maxLength={limits.name}
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="bk:flex bk:flex-col bk:gap-1.5">
        <span className="bk:text-[14px] bk:text-muted">Email</span>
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
      <label className="bk:flex bk:flex-col bk:gap-1.5">
        <span className="bk:text-[14px] bk:text-muted">
          What would you like to talk about? <span className="bk:text-faint">(optional)</span>
        </span>
        <textarea
          rows={4}
          maxLength={limits.note}
          value={values.note}
          onChange={(e) => update('note', e.target.value)}
          className={`${inputClass} bk:resize-y`}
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
        className="bk:absolute bk:-left-[9999px] bk:size-px bk:opacity-0"
      />

      {submit.status === 'error' ? (
        <p role="alert" className="bk:rounded-lg bk:border bk:border-danger/40 bk:px-3 bk:py-2 bk:text-[14px] bk:text-danger">
          {submit.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="bk:inline-flex bk:items-center bk:justify-center bk:gap-2 bk:rounded-lg bk:bg-accent bk:px-4 bk:py-2.5 bk:font-mono bk:text-[14px] bk:font-medium bk:text-accent-ink bk:transition-opacity bk:hover:opacity-90 bk:disabled:opacity-60"
      >
        {busy ? <LoaderCircle className="bk:size-4 bk:animate-spin" strokeWidth={2} aria-hidden /> : null}
        {busy ? 'Booking…' : 'Confirm booking'}
      </button>
    </form>
  );
}
