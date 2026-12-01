import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createBooking } from '../../src/server/create-booking';
import { BookingConfigError } from '../../src/server/errors';
import { memoryCalendar, memoryStore } from '../../src/server/providers';
import { lagosOptions } from '../fixtures/options';
import type { AppLogger } from '../../src/types/logger';

const BASE = 'https://book.example.com/api/booking';
const silent: AppLogger = { info: () => undefined, warn: () => undefined, error: () => undefined };

function api(overrides = {}) {
  return createBooking(lagosOptions({ store: memoryStore(), logger: silent, ...overrides }));
}

function post(body: unknown, ip = '1.1.1.1'): Request {
  return new Request(`${BASE}/bookings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  });
}

const booking = {
  start: '2026-12-07T18:00:00.000Z',
  length: 30,
  name: 'Visitor',
  email: 'visitor@example.com',
  note: '',
  timeZone: 'Europe/London',
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-07T06:00:00Z')); // Monday 07:00 in Lagos
});
afterEach(() => vi.useRealTimers());

describe('createBooking handlers', () => {
  it('serves public config without the host email', async () => {
    const res = await api().GET(new Request(`${BASE}/config`));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.host).toEqual({ name: 'Ada Host', initials: 'AH' });
    expect(body.meeting.lengths).toEqual([15, 30]);
    expect(JSON.stringify(body)).not.toContain('host@example.com');
  });

  it('lists free slots for a configured length and rejects other lengths', async () => {
    const { GET } = api();
    const ok = await GET(new Request(`${BASE}/slots?length=30`));
    expect(ok.status).toBe(200);
    expect((await ok.json()).slots[0]).toBe('2026-12-07T18:00:00.000Z');

    const bad = await GET(new Request(`${BASE}/slots?length=45`));
    expect(bad.status).toBe(422);
  });

  it('books a slot (201), then refuses the same slot (409)', async () => {
    const { POST } = api();
    const first = await POST(post(booking));
    expect(first.status).toBe(201);
    expect((await first.json()).meetingUrl).toMatch(/^https:\/\//);

    const second = await POST(post({ ...booking, email: 'other@example.com' }, '2.2.2.2'));
    expect(second.status).toBe(409);
  });

  it('rejects invalid details with 422', async () => {
    const res = await api().POST(post({ ...booking, email: 'not-an-email' }));
    expect(res.status).toBe(422);
    expect((await res.json()).error.code).toBe('INVALID_INPUT');
  });

  it('rate-limits bookings per client', async () => {
    const { POST } = api({ rateLimit: { bookings: [{ windowSeconds: 3600, max: 2 }] } });
    const codes = [];
    for (let i = 0; i < 3; i += 1) codes.push((await POST(post({ ...booking, email: 'x' }))).status);
    expect(codes).toEqual([422, 422, 429]);
  });

  it('serves an .ics for a booked event, and 404 for unknown ones', async () => {
    const { GET, POST } = api();
    const created = await (await POST(post(booking))).json();

    const res = await GET(new Request(`${BASE}/ics?event=${created.eventId}`));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('text/calendar; charset=utf-8');
    const ics = await res.text();
    expect(ics).toContain(`UID:${created.icalUid}`);
    expect(ics).toContain('SUMMARY:30 min call with Ada Host');

    expect((await GET(new Request(`${BASE}/ics?event=nope`))).status).toBe(404);
    expect((await GET(new Request(`${BASE}/ics?event=../../etc`))).status).toBe(422);
  });

  it('returns 404 for unknown resources', async () => {
    expect((await api().GET(new Request(`${BASE}/nope`))).status).toBe(404);
  });

  it('works under any mount path, with or without a trailing slash', async () => {
    const res = await api().GET(new Request('https://x.test/whatever/deep/config/'));
    expect(res.status).toBe(200);
  });
});

describe('createBooking options', () => {
  it('lists every problem in one error', () => {
    const run = () =>
      createBooking({
        host: { name: '', email: 'nope', timeZone: 'Mars/Base' },
        availability: { weekly: { mon: ['21:00-19:00'] } },
        calendar: memoryCalendar(),
      });
    expect(run).toThrow(BookingConfigError);
    expect(run).toThrow(/host\.name[\s\S]*host\.email[\s\S]*host\.timeZone[\s\S]*end after it starts/);
  });

  it('rejects a default length that is not offered', () => {
    expect(() => api({ meeting: { lengths: [15], defaultLength: 30 } })).toThrow(/defaultLength/);
  });
});
