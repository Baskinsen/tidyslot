import { cacheLife } from 'next/cache';
import { codeToHtml } from 'shiki';

/** Syntax-highlights a snippet once at build time, with both themes as CSS variables. */
export async function highlight(code: string, lang: string): Promise<string> {
  'use cache';
  cacheLife('max');
  return codeToHtml(code, {
    lang,
    themes: { light: 'github-light', dark: 'github-dark-dimmed' },
    defaultColor: false,
  });
}
