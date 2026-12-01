import { afterEach, describe, expect, it, vi } from 'vitest';
import { GoogleApiClient } from '../../src/server/google/google-api.client';
import { GoogleCalendarGateway } from '../../src/server/google/google-calendar.gateway';

const DAY = 86_400_000;

afterEach(() => vi.unstubAllGlobals());

/** Fakes Google over HTTP: a token endpoint, and free/busy that rejects ranges over 90 days like the real API. */
function fakeGoogle() {
  const freeBusyRanges: { start: number; end: number }[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      if (url.includes('oauth2.googleapis.com/token')) {
        return Response.json({ access_token: 'test-token', expires_in: 3600 });
      }
      const body = JSON.parse(String(init.body)) as { timeMin: string; timeMax: string };
      const start = Date.parse(body.timeMin);
      const end = Date.parse(body.timeMax);
      if (end - start > 90 * DAY) {
        return Response.json({ error: { message: 'The requested time range is too long.' } }, { status: 400 });
      }
      freeBusyRanges.push({ start, end });
      // One busy hour at the start of every chunk, so merging can be checked.
      const busy = [{ start: new Date(start).toISOString(), end: new Date(start + 3_600_000).toISOString() }];
      return Response.json({ calendars: { primary: { busy } } });
    }),
  );
  return freeBusyRanges;
}

describe('GoogleCalendarGateway.busy', () => {
  it('splits a long range into calls Google accepts and merges the busy times', async () => {
    const calls = fakeGoogle();
    const gateway = new GoogleCalendarGateway(
      new GoogleApiClient({ clientId: 'id', clientSecret: 'secret', refreshToken: 'refresh' }),
      'primary',
    );
    const start = Date.parse('2027-01-01T00:00:00Z');

    const busy = await gateway.busy({ start, end: start + 200 * DAY });

    expect(calls).toHaveLength(4);
    expect(calls.every((c) => c.end - c.start <= 60 * DAY)).toBe(true);
    expect(calls[0]?.start).toBe(start);
    expect(calls.at(-1)?.end).toBe(start + 200 * DAY);
    expect(busy).toHaveLength(4);
  });
});
