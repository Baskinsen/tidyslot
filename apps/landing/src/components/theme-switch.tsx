'use client';

import { useTheme } from '@/hooks/use-theme';
import { toggleTheme } from '@/lib/theme';

/** Sun and moon pill, the same one the portfolio uses. */
export function ThemeSwitch() {
  const theme = useTheme();
  const hydrated = theme !== null;
  const dark = theme !== 'light';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-[background-color,border-color,opacity] duration-300 active:scale-95 ${
        dark ? 'border-indigo-300/20 bg-[#2b2766]' : 'border-sky-400/40 bg-[#9fd6f6]'
      } ${hydrated ? 'opacity-100' : 'opacity-0'}`}
    >
      <span
        aria-hidden
        className={`absolute top-1/2 size-5 -translate-y-1/2 overflow-hidden rounded-full transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          dark
            ? 'left-[calc(100%-1.375rem)] rotate-0 bg-[#fdf1c7] shadow-[0_0_0_2px_rgb(253_241_199/0.15)]'
            : 'left-0.5 -rotate-90 bg-[#fbbf24] shadow-[0_0_0_3px_rgb(251_191_36/0.25)]'
        }`}
      >
        <span
          className={`absolute left-1.5 top-1 size-1.5 rounded-full bg-[#e8d9a0] transition-opacity duration-300 ${dark ? 'opacity-100' : 'opacity-0'}`}
        />
        <span
          className={`absolute bottom-1 right-1 size-2 rounded-full bg-[#e8d9a0] transition-opacity duration-300 ${dark ? 'opacity-100' : 'opacity-0'}`}
        />
      </span>
    </button>
  );
}
