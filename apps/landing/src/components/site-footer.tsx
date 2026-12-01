import { SITE } from '@/constants/site';

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-3 px-5 py-10 font-mono text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          {SITE.name} · MIT · built by{' '}
          <a href={SITE.author.url} className="link-draw text-fg">
            {SITE.author.name}
          </a>
        </p>
        <p className="flex gap-5">
          <a href={SITE.github} className="link-draw hover:text-fg">
            GitHub
          </a>
          <a href={SITE.npm} className="link-draw hover:text-fg">
            npm
          </a>
          <a href={SITE.liveExample} className="link-draw hover:text-fg">
            In production
          </a>
        </p>
      </div>
    </footer>
  );
}
