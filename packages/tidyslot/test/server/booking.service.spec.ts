import { describe, expect, it } from 'vitest';
import { BookingService } from '../../src/server/booking/booking.service';
import { resolveOptions } from '../../src/server/config/resolve-options';
import { BookingError, UpstreamError } from '../../src/server/errors';
import { MemoryCalendarGateway } from '../../src/server/memory/memory-calendar.gateway';
import { MemoryMailer } from '../../src/server/memory/memory.mailer';
import { MemoryStore } from '../../src/server/memory/memory.store';
import { lagosOptions } from '../fixtures/options';
import type { BookingRequest, TimeRange } from '../../src/types/booking';
import type { CreatedCalendarEvent, NewCalendarEvent } from '../../src/types/calendar';
import type { AppLogger } from '../../src/types/logger';

const AVAILABILITY = resolveOptions(lagosOptions()).rules;

const NOW = Date.parse('2026-12-07T06:00:00Z'); // Monday 07:00 Lagos
const silent: AppLogger = { info: () => undefined, warn: () => undefined, error: () => undefined };

function setup(calendar = new MemoryCalendarGateway()) {
  const mailer = new MemoryMailer();
  const store = new MemoryStore(() => NOW);
  const service = new BookingService({
    rules: AVAILABILITY,
    calendar,
    store,
    mailer,
    logger: silent,
    host: { name: 'Ada Host', email: 'owner@example.com' },
    now: () => NOW,
  });
  return { service, calendar, mailer };
}

function request(overrides: Partial<BookingRequest> = {}): BookingRequest {
  return {
    start: '2026-12-07T18:00:00.000Z',
    length: 30,
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    note: 'Talk about an app',
    timeZone: 'Europe/London',
    ...overrides,
  };
}

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
    return undefined;
  } catch (err) {
    return err instanceof BookingError ? err.code : 'UNEXPECTED';
  }
}

describe('BookingService.book', () => {
  it('creates the calendar event, emails the host and returns the Meet link', async () => {
    const { service, calendar, mailer } = setup();
    const booking = await service.book(request());

    expect(booking.start).toBe('2026-12-07T18:00:00.000Z');
    expect(booking.end).toBe('2026-12-07T18:30:00.000Z');
    expect(booking.meetingUrl).toMatch(/^https:\/\/meet\.google\.com\//);
    expect(calendar.events[0]?.attendee).toEqual({ name: 'Ada Lovelace', email: 'ada@example.com' });
    expect(mailer.sent[0]?.to).toBe('owner@example.com');
  });

  it('lets only one of two simultaneous requests for the same slot through', async () => {
    const { service, calendar } = setup();
    const results = await Promise.all([codeOf(service.book(request())), codeOf(service.book(request()))]);

    expect(results.sort()).toEqual(['SLOT_TAKEN', undefined]);
    expect(calendar.events).toHaveLength(1);
  });

  it('rejects a 15 minute booking inside an existing 30 minute one', async () => {
    const { service } = setup();
    await service.book(request());
    expect(await codeOf(service.book(request({ start: '2026-12-07T18:15:00.000Z', length: 15 })))).toBe('SLOT_TAKEN');
  });

  it('rejects a slot that is busy on the calendar and frees the lock', async () => {
    const busy: TimeRange[] = [{ start: Date.parse('2026-12-07T18:00:00Z'), end: Date.parse('2026-12-07T18:30:00Z') }];
    const calendar = new MemoryCalendarGateway(busy);
    const { service } = setup(calendar);

    expect(await codeOf(service.book(request()))).toBe('SLOT_TAKEN');
    busy.length = 0; // the owner clears the conflict
    await expect(service.book(request())).resolves.toMatchObject({ start: '2026-12-07T18:00:00.000Z' });
  });

  it('rejects a time the weekly rules do not offer', async () => {
    const { service } = setup();
    expect(await codeOf(service.book(request({ start: '2026-12-08T12:00:00.000Z' })))).toBe('SLOT_NOT_OFFERED');
  });

  it('reports a calendar outage as UPSTREAM_FAILED and releases the slot for a retry', async () => {
    class FlakyCalendar extends MemoryCalendarGateway {
      failNext = true;
      override async createEvent(event: NewCalendarEvent): Promise<CreatedCalendarEvent> {
        if (this.failNext) {
          this.failNext = false;
          throw new UpstreamError('google', 'boom');
        }
        return super.createEvent(event);
      }
    }
    const { service } = setup(new FlakyCalendar());

    expect(await codeOf(service.book(request()))).toBe('UPSTREAM_FAILED');
    await expect(service.book(request())).resolves.toBeDefined();
  });

  it('keeps the booking when the host email fails', async () => {
    const { service, mailer } = setup();
    mailer.send = async () => {
      throw new Error('smtp down');
    };
    await expect(service.book(request())).resolves.toBeDefined();
  });
});

describe('BookingService.freeSlots', () => {
  it('hides slots that are already booked', async () => {
    const { service } = setup();
    await service.book(request());
    const free = (await service.freeSlots(30)).map((s) => new Date(s.start).toISOString());
    expect(free).not.toContain('2026-12-07T18:00:00.000Z');
    expect(free).toContain('2026-12-07T18:30:00.000Z');
  });
});
