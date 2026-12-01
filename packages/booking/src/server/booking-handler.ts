import { MAX_BODY_BYTES } from '../core/defaults';
import { bookingRequestSchema, meetingLengthSchema } from './booking/booking-schema';
import { errorResponse, toErrorResponse } from './http.util';
import type { SlotsResponse } from '../types/booking';
import type { BookingHandlerDeps } from '../types/internal';


/**
 * HTTP transport for the booking API, mounted under any base path:
 *   GET  {base}/config          public host and meeting settings
 *   GET  {base}/slots?length=30 free slot starts
 *   POST {base}/bookings        book a slot
 * Uses only Web Request/Response, so it runs in Next.js route handlers, Remix, Hono and others.
 */
export class BookingHandler {
  private readonly lengthSchema: ReturnType<typeof meetingLengthSchema>;
  private readonly requestSchema: ReturnType<typeof bookingRequestSchema>;

  constructor(private readonly deps: BookingHandlerDeps) {
    this.lengthSchema = meetingLengthSchema(deps.config.lengths);
    this.requestSchema = bookingRequestSchema(deps.config.lengths);
  }

  async get(request: Request): Promise<Response> {
    // Read the URL before any try/catch: frameworks (e.g. Next.js prerendering) signal through it.
    const url = new URL(request.url);
    const resource = url.pathname.replace(/\/+$/, '').split('/').pop();
    try {
      if (resource === 'config') return Response.json(this.deps.config.public);
      if (resource === 'slots') return await this.slots(request, url);
      return errorResponse('NOT_FOUND', 'Unknown booking endpoint.');
    } catch (err) {
      return toErrorResponse(err, this.deps.logger);
    }
  }

  async post(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const resource = url.pathname.replace(/\/+$/, '').split('/').pop();
    try {
      if (resource === 'bookings') return await this.book(request, url);
      return errorResponse('NOT_FOUND', 'Unknown booking endpoint.');
    } catch (err) {
      return toErrorResponse(err, this.deps.logger);
    }
  }

  private async slots(request: Request, url: URL): Promise<Response> {
    const length = this.lengthSchema.safeParse(url.searchParams.get('length'));
    if (!length.success) return errorResponse('INVALID_INPUT', length.error.issues[0]?.message ?? 'Invalid length.');

    const allowed = await this.deps.rateLimiter.allow('slots', this.deps.clientKey(request), this.deps.config.rateLimits.slots);
    if (!allowed) return errorResponse('RATE_LIMITED', 'Too many requests. Please wait a minute.');

    const slots = await this.deps.service.freeSlots(length.data);
    const body: SlotsResponse = {
      length: length.data,
      hostTimeZone: this.deps.config.rules.timeZone,
      generatedAt: new Date().toISOString(),
      slots: slots.map((s) => new Date(s.start).toISOString()),
    };
    return Response.json(body, { headers: { 'cache-control': 'no-store' } });
  }

  private async book(request: Request, url: URL): Promise<Response> {
    const allowed = await this.deps.rateLimiter.allow(
      'book',
      this.deps.clientKey(request),
      this.deps.config.rateLimits.bookings,
    );
    if (!allowed) return errorResponse('RATE_LIMITED', 'Too many booking attempts. Please try again later.');

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return errorResponse('INVALID_INPUT', 'Request is too large.');
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      return errorResponse('INVALID_INPUT', 'Request body must be JSON.');
    }

    const parsed = this.requestSchema.safeParse(json);
    if (!parsed.success) {
      return errorResponse('INVALID_INPUT', parsed.error.issues[0]?.message ?? 'Invalid booking details.');
    }
    const { start, length, name, email, note, timeZone } = parsed.data;
    const booking = await this.deps.service.book({ start, length, name, email, note, timeZone }, url.host);
    return Response.json(booking, { status: 201 });
  }
}
