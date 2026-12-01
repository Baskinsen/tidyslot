import { describe, expect, it } from 'vitest';
import { candidateSlots, coveredBlocks, findOfferedSlot, freeSlots, splitRange } from '../../src/core/slots.util';
import { resolveOptions } from '../../src/server/config/resolve-options';
import { lagosOptions } from '../fixtures/options';

const AVAILABILITY = resolveOptions(lagosOptions()).rules;

// Monday 7 Dec 2026, 07:00 in Lagos (UTC+1).
const MONDAY_MORNING = Date.parse('2026-12-07T06:00:00Z');
const iso = (ms: number) => new Date(ms).toISOString();

describe('candidateSlots', () => {
  it('offers Monday evening 7–9 pm Lagos time in 30 minute steps', () => {
    const slots = candidateSlots(AVAILABILITY, 30, MONDAY_MORNING).slice(0, 4).map((s) => iso(s.start));
    expect(slots).toEqual([
      '2026-12-07T18:00:00.000Z',
      '2026-12-07T18:30:00.000Z',
      '2026-12-07T19:00:00.000Z',
      '2026-12-07T19:30:00.000Z',
    ]);
  });

  it('offers 15 minute slots in 15 minute steps', () => {
    const monday = candidateSlots(AVAILABILITY, 15, MONDAY_MORNING).filter((s) => iso(s.start).startsWith('2026-12-07'));
    expect(monday).toHaveLength(8);
  });

  it('offers Saturday 10 am–2 pm and nothing on Sunday', () => {
    const slots = candidateSlots(AVAILABILITY, 30, MONDAY_MORNING).map((s) => iso(s.start));
    expect(slots.filter((s) => s.startsWith('2026-12-12'))).toHaveLength(8);
    expect(slots).toContain('2026-12-12T09:00:00.000Z');
    expect(slots.filter((s) => s.startsWith('2026-12-13'))).toHaveLength(0);
  });

  it('skips slots inside the 12 hour notice period', () => {
    const lateMonday = Date.parse('2026-12-07T07:00:00Z'); // 08:00 Lagos; cut-off 19:00Z
    const first = candidateSlots(AVAILABILITY, 30, lateMonday)[0];
    expect(first && iso(first.start)).toBe('2026-12-07T19:00:00.000Z');
  });

  it('stops at the 21 day horizon', () => {
    const slots = candidateSlots(AVAILABILITY, 30, MONDAY_MORNING);
    const last = slots.at(-1);
    expect(last && last.start).toBeLessThan(MONDAY_MORNING + 21 * 24 * 3_600_000);
  });
});

describe('freeSlots', () => {
  it('removes slots that overlap a busy range, keeping ones that only touch it', () => {
    const candidates = candidateSlots(AVAILABILITY, 30, MONDAY_MORNING).slice(0, 4);
    const busy = [{ start: Date.parse('2026-12-07T18:30:00Z'), end: Date.parse('2026-12-07T18:45:00Z') }];
    expect(freeSlots(candidates, busy).map((s) => iso(s.start))).toEqual([
      '2026-12-07T18:00:00.000Z',
      '2026-12-07T19:00:00.000Z',
      '2026-12-07T19:30:00.000Z',
    ]);
  });
});

describe('findOfferedSlot', () => {
  it('rejects a start time the rules do not offer', () => {
    expect(findOfferedSlot(AVAILABILITY, 30, Date.parse('2026-12-07T18:10:00Z'), MONDAY_MORNING)).toBeUndefined();
    expect(findOfferedSlot(AVAILABILITY, 30, Date.parse('2026-12-08T10:00:00Z'), MONDAY_MORNING)).toBeUndefined();
  });
});

describe('coveredBlocks', () => {
  it('lists each 15 minute block a 30 minute range covers', () => {
    const start = Date.parse('2026-12-07T18:00:00Z');
    expect(coveredBlocks({ start, end: start + 30 * 60_000 }, 15).map(iso)).toEqual([
      '2026-12-07T18:00:00.000Z',
      '2026-12-07T18:15:00.000Z',
    ]);
  });
});

describe('splitRange', () => {
  it('covers a long range with consecutive pieces no longer than the limit', () => {
    const day = 86_400_000;
    const pieces = splitRange({ start: 0, end: 150 * day }, 60 * day);
    expect(pieces).toEqual([
      { start: 0, end: 60 * day },
      { start: 60 * day, end: 120 * day },
      { start: 120 * day, end: 150 * day },
    ]);
  });

  it('returns the range itself when it is short enough', () => {
    expect(splitRange({ start: 5, end: 10 }, 100)).toEqual([{ start: 5, end: 10 }]);
  });
});
