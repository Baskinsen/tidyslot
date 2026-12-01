import type { BookingErrorCode } from '../types/booking';

/** An error response from this app's own API, as seen by the browser. */
export class ApiRequestError extends Error {
  constructor(
    readonly code: BookingErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}
