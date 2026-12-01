import { describe, expect, it } from 'vitest';
import { RateLimiter } from '../../src/server/rate-limit/rate-limiter';
import { MemoryStore } from '../../src/server/memory/memory.store';

describe('RateLimiter', () => {
  it('blocks the request after the limit and allows again in the next window', async () => {
    let now = Date.parse('2026-12-07T10:00:00Z');
    const limiter = new RateLimiter(new MemoryStore(() => now), () => now);
    const rules = [{ windowSeconds: 3600, max: 2 }];

    expect(await limiter.allow('book', '1.2.3.4', rules)).toBe(true);
    expect(await limiter.allow('book', '1.2.3.4', rules)).toBe(true);
    expect(await limiter.allow('book', '1.2.3.4', rules)).toBe(false);
    expect(await limiter.allow('book', '5.6.7.8', rules)).toBe(true);

    now += 3600_000;
    expect(await limiter.allow('book', '1.2.3.4', rules)).toBe(true);
  });
});
