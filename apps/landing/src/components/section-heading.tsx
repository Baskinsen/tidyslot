interface SectionHeadingProps {
  readonly kicker: string;
  readonly title: string;
  readonly lead?: string;
}

/** Mono kicker ("$ demo"), section title and an optional lead line, as on the portfolio. */
export function SectionHeading({ kicker, title, lead }: SectionHeadingProps) {
  return (
    <div className="max-w-[680px]">
      <p className="font-mono text-[13px] text-muted">
        <span className="text-accent">$</span> {kicker}
      </p>
      <h2 className="mt-3 text-3xl font-medium tracking-tight text-fg sm:text-[34px]">{title}</h2>
      {lead ? <p className="mt-3 text-[17px] leading-[1.65] text-muted">{lead}</p> : null}
    </div>
  );
}
