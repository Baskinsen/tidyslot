'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchSlots } from './api-client';
import type { MeetingLength, SlotsResponse } from '../types/booking';
import type { SlotsState } from '../types/ui';

interface Loaded {
  readonly key: string;
  readonly data?: SlotsResponse;
  readonly error?: string;
}

/** Free slots for a meeting length, refetched when the length changes or on `reload()`. */
export function useSlots(endpoint: string, length: MeetingLength): { state: SlotsState; reload: () => void } {
  const [nonce, setNonce] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>();
  const key = `${endpoint}:${length}:${nonce}`;

  useEffect(() => {
    const controller = new AbortController();
    fetchSlots(endpoint, length, controller.signal)
      .then((data) => setLoaded({ key, data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setLoaded({ key, error: err instanceof Error ? err.message : 'Could not load times.' });
      });
    return () => controller.abort();
  }, [endpoint, length, key]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  let state: SlotsState = { status: 'loading' };
  if (loaded?.key === key) {
    state = loaded.data ? { status: 'ready', data: loaded.data } : { status: 'error', message: loaded.error ?? '' };
  }
  return { state, reload };
}
