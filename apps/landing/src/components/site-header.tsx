import { GithubIcon } from '@/components/github-icon';
import { Mark } from '@/components/mark';
import { ThemeSwitch } from '@/components/theme-switch';
import { SITE } from '@/constants/site';

const LINKS = [
  { href: '#demo', label: 'Demo' },
  { href: '#features', label: 'Features' },
  { href: '#quickstart', label: 'Quickstart' },
  { href: '#faq', label: 'FAQ' },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2 text-[15px] font-medium text-fg">
          <Mark className="size-5 text-accent" />
          {SITE.name}
        </a>
        <nav className="flex items-center gap-5 font-mono text-[13px] text-muted">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="hidden transition-colors hover:text-fg md:inline">
              {link.label}
            </a>
          ))}
          <a href={SITE.docs} className="transition-colors hover:text-fg">
            Docs
          </a>
          <a href={SITE.github} aria-label="GitHub" className="transition-colors hover:text-fg">
            <GithubIcon className="size-[18px]" />
          </a>
          <ThemeSwitch />
        </nav>
      </div>
    </header>
  );
}
