import { BookingHandler } from './booking-handler';
import { BookingService } from './booking/booking.service';
import { resolveOptions } from './config/resolve-options';
import { ConsoleLogger } from './console.logger';
import { clientIp } from './http.util';
import { MemoryStore } from './memory/memory.store';
import { RateLimiter } from './rate-limit/rate-limiter';
import type { BookingApi, BookingOptions } from '../types/options';

/**
 * Validates the options (throwing one error that lists every problem) and returns request
 * handlers for the booking API. Create it once per server, at module scope.
 */
export function createBooking(options: BookingOptions): BookingApi {
  const config = resolveOptions(options);
  const logger = options.logger ?? new ConsoleLogger();
  const store = options.store ?? new MemoryStore();
  const service = new BookingService({
    rules: config.rules,
    calendar: options.calendar.calendar,
    store,
    mailer: options.notifyHost === false ? undefined : options.calendar.mailer,
    logger,
    host: config.host,
  });
  const handler = new BookingHandler({
    config,
    service,
    rateLimiter: new RateLimiter(store),
    logger,
    clientKey: options.clientKey ?? clientIp,
  });
  return {
    GET: (request) => handler.get(request),
    POST: (request) => handler.post(request),
    publicConfig: config.public,
  };
}
