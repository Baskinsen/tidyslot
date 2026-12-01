import { GmailMailer } from './google/gmail.mailer';
import { GoogleApiClient } from './google/google-api.client';
import { GoogleCalendarGateway } from './google/google-calendar.gateway';
import { MemoryCalendarGateway } from './memory/memory-calendar.gateway';
import { MemoryMailer } from './memory/memory.mailer';
import { MemoryStore } from './memory/memory.store';
import { RedisStore } from './redis/redis.store';
import type { TimeRange } from '../types/booking';
import type { CalendarProvider, KeyValueStore, RedisLike } from '../types/calendar';
import type { GoogleCalendarOptions } from '../types/options';

/** Google Calendar free/busy + events with Google Meet links; host emails go out through Gmail. */
export function googleCalendar(options: GoogleCalendarOptions): CalendarProvider {
  const api = new GoogleApiClient(options);
  const calendar = new GoogleCalendarGateway(api, options.calendarId ?? 'primary');
  return options.sendHostEmail === false ? { calendar } : { calendar, mailer: new GmailMailer(api) };
}

/** In-process calendar for local development and tests. Events vanish on restart. */
export function memoryCalendar(busy: TimeRange[] = []): CalendarProvider {
  return { calendar: new MemoryCalendarGateway(busy), mailer: new MemoryMailer() };
}

/** Redis-backed store, e.g. `upstashStore(Redis.fromEnv())` with `@upstash/redis`. */
export function upstashStore(redis: RedisLike): KeyValueStore {
  return new RedisStore(redis);
}

/** Single-process store. Fine locally; on serverless each instance has its own, so use Redis there. */
export function memoryStore(): KeyValueStore {
  return new MemoryStore();
}
