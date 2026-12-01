'use client';

import { useSyncExternalStore } from 'react';
import { THEME_CHANGE_EVENT } from '@/constants/theme';
import { currentTheme } from '@/lib/theme';
import type { Theme } from '@/types/theme';

function subscribe(onChange: () => void): () => void {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, onChange);
}

/** The active theme, or null during server render and hydration. */
export function useTheme(): Theme | null {
  return useSyncExternalStore(subscribe, currentTheme, () => null);
}
