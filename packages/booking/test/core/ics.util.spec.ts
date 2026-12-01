import { describe, expect, it } from 'vitest';
import { buildIcs, escapeIcsText, foldIcsLine } from '../../src/core/ics.util';

const event = {
  uid: 'abc123@google.com',
  start: Date.parse('2026-12-02T18:00:00Z'),
  end: Date.parse('2026-12-02T18:30:00Z'),
  summary: '30 min call with Ada Host',
  description: 'Join: https://meet.google.com/abc-defg-hij',
  url: 'https://meet.google.com/abc-defg-hij',
  reminderMinutes: 15,
};

describe('buildIcs', () => {
  it('writes a CRLF-terminated calendar with UTC times, the shared UID and a reminder', () => {
    const ics = buildIcs(event, Date.parse('2026-12-01T10:00:00Z'));
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('UID:abc123@google.com\r\n');
    expect(ics).toContain('DTSTAMP:20261201T100000Z\r\n');
    expect(ics).toContain('DTSTART:20261202T180000Z\r\nDTEND:20261202T183000Z\r\n');
    expect(ics).toContain('URL:https://meet.google.com/abc-defg-hij\r\n');
    expect(ics).toContain('TRIGGER:-PT15M\r\n');
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/\n/);
  });
});

describe('escapeIcsText', () => {
  it('escapes backslashes, semicolons, commas and newlines', () => {
    expect(escapeIcsText('a\\b;c,d\ne')).toBe('a\\\\b\;c\\,d\\ne');
  });
});

describe('foldIcsLine', () => {
  it('keeps every physical line within 75 octets without splitting multi-byte characters', () => {
    const line = `SUMMARY:${'Café × '.repeat(30)}`;
    const folded = foldIcsLine(line);
    const physical = folded.split('\r\n');
    expect(physical.length).toBeGreaterThan(1);
    for (const part of physical) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    expect(physical.map((p, i) => (i === 0 ? p : p.slice(1))).join('')).toBe(line);
  });
});
