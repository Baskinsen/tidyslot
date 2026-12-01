'use client';

import { useEffect, useState } from 'react';
import { fetchConfig } from './api-client';
import type { PublicBookingConfig } from '../types/booking';
import type { ConfigState } from '../types/ui';

interface Loaded {
  readonly endpoint: string;
  readonly config?: PublicBookingConfig;
  readonly error?: string;
}

/** The host's public settings: the `initial` value when given, otherwise fetched from `{endpoint}/config`. */
export function useBookingConfig(endpoint: string, initial: PublicBookingConfig | undefined): ConfigState {
  const [loaded, setLoaded] = useState<Loaded>();

  useEffect(() => {
    if (initial) return;
    const controller = new AbortController();
    fetchConfig(endpoint, controller.signal)
      .then((config) => setLoaded({ endpoint, config }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setLoaded({ endpoint, error: err instanceof Error ? err.message : 'Could not load booking settings.' });
      });
    return () => controller.abort();
  }, [endpoint, initial]);

  if (initial) return { status: 'ready', config: initial };
  if (loaded?.endpoint !== endpoint) return { status: 'loading' };
  return loaded.config ? { status: 'ready', config: loaded.config } : { status: 'error', message: loaded.error ?? '' };
}
