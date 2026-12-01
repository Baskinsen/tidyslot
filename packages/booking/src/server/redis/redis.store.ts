import type { KeyValueStore, RedisLike } from '../../types/calendar';

/** Shared store on Redis (e.g. Upstash over REST), so every serverless instance sees the same locks. */
export class RedisStore implements KeyValueStore {
  constructor(private readonly redis: RedisLike) {}

  async setIfAbsent(key: string, value: string, ttlSeconds: number): Promise<boolean> {
    const result = await this.redis.set(key, value, { nx: true, ex: ttlSeconds });
    return result === 'OK';
  }

  async delete(keys: readonly string[]): Promise<void> {
    if (keys.length > 0) await this.redis.del(...keys);
  }

  async increment(key: string, ttlSeconds: number): Promise<number> {
    const count = await this.redis.incr(key);
    // Start the window on the first hit. If this expire is lost, the next window's key is new anyway.
    if (count === 1) await this.redis.expire(key, ttlSeconds);
    return count;
  }
}
