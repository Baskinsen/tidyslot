import type { KeyValueStore } from '../../types/calendar';
import type { RateLimitRule } from '../../types/rate-limit';

/** Fixed-window counters in the shared store; a request must pass every rule. */
export class RateLimiter {
  constructor(
    private readonly store: KeyValueStore,
    private readonly now: () => number = Date.now,
  ) {}

  /** Counts the request against each rule and returns false if any limit is exceeded. */
  async allow(scope: string, subject: string, rules: readonly RateLimitRule[]): Promise<boolean> {
    const counts = await Promise.all(
      rules.map((rule) => {
        const window = Math.floor(this.now() / (rule.windowSeconds * 1000));
        return this.store.increment(`rl:${scope}:${rule.windowSeconds}:${window}:${subject}`, rule.windowSeconds);
      }),
    );
    return counts.every((count, i) => count <= (rules[i]?.max ?? 0));
  }
}
