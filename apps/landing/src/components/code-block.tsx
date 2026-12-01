import { highlight } from '@/lib/highlight';

interface CodeBlockProps {
  readonly code: string;
  readonly lang: string;
  readonly file?: string;
}

/** A highlighted snippet in a hairline card, with an optional file name bar. */
export async function CodeBlock({ code, lang, file }: CodeBlockProps) {
  const html = await highlight(code, lang);
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-raised">
      {file ? (
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 font-mono text-[12px] text-muted">
          <span aria-hidden className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
          </span>
          <span className="ml-2">{file}</span>
        </div>
      ) : null}
      {/* Shiki output from our own constants, rendered at build time. */}
      <div className="code-block" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
