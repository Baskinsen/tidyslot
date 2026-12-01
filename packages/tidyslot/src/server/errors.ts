import type { BookingErrorCode } from '../types/booking';

/** A failure the visitor can act on; mapped to an HTTP status at the route boundary. */
export class BookingError extends Error {
  constructor(
    readonly code: BookingErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'BookingError';
  }
}

/** A call to Google (or another dependency) failed or returned something unexpected. */
export class UpstreamError extends Error {
  readonly code = 'UPSTREAM';
  /** HTTP status from the dependency, when it answered with an error. */
  readonly status: number | undefined;

  constructor(
    readonly service: string,
    message: string,
    options?: ErrorOptions & { status?: number },
  ) {
    super(`${service}: ${message}`, options);
    this.name = 'UpstreamError';
    this.status = options?.status;
  }
}

/** `createBooking()` was given options it cannot run with; the message lists every problem. */
export class BookingConfigError extends Error {
  readonly code = 'CONFIG_INVALID';

  constructor(message: string) {
    super(message);
    this.name = 'BookingConfigError';
  }
}
