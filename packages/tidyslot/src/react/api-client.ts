import { ApiRequestError } from './api-error';
import type {
  ApiErrorBody,
  BookingRequest,
  ConfirmedBooking,
  MeetingLength,
  PublicBookingConfig,
  SlotsResponse,
} from '../types/booking';

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== 'object' || value === null || !('error' in value)) return false;
  const error = value.error;
  return typeof error === 'object' && error !== null && 'code' in error && 'message' in error;
}

async function readJson<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    if (isApiErrorBody(body)) throw new ApiRequestError(body.error.code, body.error.message);
    throw new ApiRequestError('UPSTREAM_FAILED', 'Something went wrong. Please try again.');
  }
  // Our own API's success shape, defined by the route handlers in this repo.
  return body as T;
}

/** Joins the mount point and a resource without doubling slashes: ("/api/booking/", "slots"). */
function apiUrl(endpoint: string, resource: string): string {
  return `${endpoint.replace(/\/+$/, '')}/${resource}`;
}

/** Link to the server-built .ics for a booking; a real URL so iOS Safari offers "Add to Calendar". */
export function icsUrl(endpoint: string, eventId: string): string {
  return `${apiUrl(endpoint, 'ics')}?event=${encodeURIComponent(eventId)}`;
}

export async function fetchConfig(endpoint: string, signal: AbortSignal): Promise<PublicBookingConfig> {
  const response = await fetch(apiUrl(endpoint, 'config'), { signal });
  return readJson<PublicBookingConfig>(response);
}

export async function fetchSlots(endpoint: string, length: MeetingLength, signal: AbortSignal): Promise<SlotsResponse> {
  const response = await fetch(`${apiUrl(endpoint, 'slots')}?length=${length}`, { signal, cache: 'no-store' });
  return readJson<SlotsResponse>(response);
}

export async function createBooking(
  endpoint: string,
  request: BookingRequest & { website: string },
): Promise<ConfirmedBooking> {
  const response = await fetch(apiUrl(endpoint, 'bookings'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
  });
  return readJson<ConfirmedBooking>(response);
}
