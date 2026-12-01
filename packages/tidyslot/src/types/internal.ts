import type { AvailabilityRules, PublicBookingConfig } from './booking';
import type { CalendarGateway, KeyValueStore, Mailer } from './calendar';
import type { AppLogger } from './logger';
import type { BookingService } from '../server/booking/booking.service';
import type { RateLimiter } from '../server/rate-limit/rate-limiter';
import type { RateLimitRule } from './rate-limit';

/** `BookingOptions` after validation and defaults: what the router and service run on. */
export interface ResolvedConfig {
  readonly public: PublicBookingConfig;
  readonly rules: AvailabilityRules;
  readonly host: { readonly name: string; readonly email: string };
  readonly lengths: readonly number[];
  readonly rateLimits: { readonly bookings: readonly RateLimitRule[]; readonly slots: readonly RateLimitRule[] };
}

export interface BookingServiceDeps {
  readonly rules: AvailabilityRules;
  readonly calendar: CalendarGateway;
  readonly store: KeyValueStore;
  /** Undefined when host notifications are off or the provider cannot send mail. */
  readonly mailer: Mailer | undefined;
  readonly logger: AppLogger;
  readonly host: { readonly name: string; readonly email: string };
  readonly now?: () => number;
}

export interface BookingHandlerDeps {
  readonly config: ResolvedConfig;
  readonly service: BookingService;
  readonly rateLimiter: RateLimiter;
  readonly logger: AppLogger;
  readonly clientKey: (request: Request) => string;
}
