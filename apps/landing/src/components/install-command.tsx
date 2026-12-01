'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface InstallCommandProps {
  readonly command: string;
}

/** "$ pnpm add tidyslot" with a copy button. */
export function InstallCommand({ command }: InstallCommandProps) {
  const [copied, setCopied] = useState(false);

  function copy(): void {
    navigator.clipboard
      .writeText(command)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => undefined);
  }

  return (
    <div className="inline-flex items-center gap-3 rounded-lg border border-line bg-raised py-2 pl-4 pr-2 font-mono text-[14px]">
      <span>
        <span className="text-accent">$</span> <span className="text-fg">{command}</span>
      </span>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Copied' : 'Copy install command'}
        className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-raised-2 hover:text-fg"
      >
        {copied ? <Check className="size-4 text-live" strokeWidth={1.75} /> : <Copy className="size-4" strokeWidth={1.5} />}
      </button>
    </div>
  );
}
