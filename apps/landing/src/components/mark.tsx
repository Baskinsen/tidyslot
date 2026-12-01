interface MarkProps {
  readonly className?: string;
}

/** Personal mark from the portfolio: a card with a folded corner. */
export function Mark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9.8L20 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z" fill="currentColor" />
      <path d="M15.3 4v3.2a1.5 1.5 0 0 0 1.5 1.5H20" fill="none" stroke="var(--color-bg)" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
