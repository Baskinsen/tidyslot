'use client';

import { useSyncExternalStore } from 'react';

const noSubscription = () => () => undefined;
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** The browser's IANA time zone, or null during server render and hydration. */
export function useVisitorTimeZone(): string | null {
  return useSyncExternalStore(noSubscription, browserZone, () => null);
}
