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

describe('GoogleCalendarGateway.bookedEvent', () => {
  function stubEvent(status: number, event: object) {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.includes('oauth2.googleapis.com/token')
          ? Response.json({ access_token: 't', expires_in: 3600 })
          : Response.json(event, { status }),
      ),
    );
    return new GoogleCalendarGateway(new GoogleApiClient({ clientId: 'i', clientSecret: 's', refreshToken: 'r' }), 'primary');
  }
  const base = {
    id: 'ev1',
    iCalUID: 'ev1@google.com',
    start: { dateTime: '2027-01-04T18:00:00Z' },
    end: { dateTime: '2027-01-04T18:30:00Z' },
    hangoutLink: 'https://meet.google.com/abc-defg-hij',
  };

  it('returns events this app created', async () => {
    const gateway = stubEvent(200, { ...base, extendedProperties: { private: { bookedVia: 'tidyslot' } } });
    expect(await gateway.bookedEvent('ev1')).toMatchObject({ icalUid: 'ev1@google.com' });
  });

  it('still recognises events booked before the rename to Tidyslot', async () => {
    const gateway = stubEvent(200, { ...base, extendedProperties: { private: { bookedVia: '@baskinsen/booking' } } });
    expect(await gateway.bookedEvent('ev1')).toBeDefined();
  });

  it("refuses the host's other events, cancelled events and missing ones", async () => {
    expect(await stubEvent(200, base).bookedEvent('ev1')).toBeUndefined();
    const cancelled = { ...base, status: 'cancelled', extendedProperties: { private: { bookedVia: 'tidyslot' } } };
    expect(await stubEvent(200, cancelled).bookedEvent('ev1')).toBeUndefined();
    expect(await stubEvent(404, { error: { message: 'Not Found' } }).bookedEvent('ev1')).toBeUndefined();
  });
});
