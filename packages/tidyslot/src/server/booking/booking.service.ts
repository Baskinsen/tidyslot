import { SLOT_BLOCK_MINUTES, SLOT_HOLD_SECONDS } from '../../core/defaults';
import { eventDescription, eventSummary, hostNotification } from '../../core/booking-text.util';
import { buildIcs } from '../../core/ics.util';
import { candidateSlots, coveredBlocks, findOfferedSlot, freeSlots } from '../../core/slots.util';
import { BookingError, UpstreamError } from '../errors';
import type { BookingRequest, ConfirmedBooking, MeetingLength, TimeRange } from '../../types/booking';
import type { CreatedCalendarEvent } from '../../types/calendar';
import type { BookingServiceDeps } from '../../types/internal';

/**
 * Offers free slots and books them. Double booking is prevented in two layers: every
 * small block a booking covers is claimed atomically in the shared store (so two
 * concurrent requests cannot both pass), then the calendar is re-checked for anything booked
 * elsewhere before the event is created.
 */
export class BookingService {
  private readonly now: () => number;

  constructor(private readonly deps: BookingServiceDeps) {
    this.now = deps.now ?? Date.now;
  }

  async freeSlots(length: MeetingLength): Promise<TimeRange[]> {
    const candidates = candidateSlots(this.deps.rules, length, this.now());
    const first = candidates[0];
    const last = candidates.at(-1);
    if (!first || !last) return [];
    const busy = await this.calendarCall(() => this.deps.calendar.busy({ start: first.start, end: last.end }));
    return freeSlots(candidates, busy);
  }

  /** Books a slot. `source` (the booking page's host name) is noted in the event description. */
  async book(request: BookingRequest, source?: string): Promise<ConfirmedBooking> {
    const slot = findOfferedSlot(this.deps.rules, request.length, Date.parse(request.start), this.now());
    if (!slot) throw new BookingError('SLOT_NOT_OFFERED', 'That time is not one of the offered slots.');

    const keys = coveredBlocks(slot, SLOT_BLOCK_MINUTES).map((block) => `ts:${this.deps.host.email}:slot:${block}`);
    await this.claim(keys);

    let created: CreatedCalendarEvent;
    try {
      const busy = await this.calendarCall(() => this.deps.calendar.busy(slot));
      if (busy.length > 0) throw new BookingError('SLOT_TAKEN', 'Someone just took that time. Please pick another.');
      created = await this.calendarCall(() =>
        this.deps.calendar.createEvent({
          range: slot,
          summary: eventSummary(request, this.deps.host.name),
          description: eventDescription(request, slot, source),
          hostTimeZone: this.deps.rules.timeZone,
          attendee: { name: request.name, email: request.email },
          requestId: crypto.randomUUID(),
        }),
      );
    } catch (err) {
      await this.release(keys);
      throw err;
    }

    this.deps.logger.info({ eventId: created.id, start: slot.start, length: request.length }, 'booking created');
    await this.notifyHost(request, slot, created.meetingUrl);

    return {
      start: new Date(slot.start).toISOString(),
      end: new Date(slot.end).toISOString(),
      meetingUrl: created.meetingUrl,
      eventId: created.id,
      icalUid: created.icalUid,
    };
  }

  /** An .ics file for a booked event, or undefined if the event is unknown or not one of ours. */
  async icsFor(eventId: string): Promise<string | undefined> {
    const event = await this.calendarCall(() => this.deps.calendar.bookedEvent(eventId));
    if (!event) return undefined;
    const minutes = Math.round((event.range.end - event.range.start) / 60_000);
    return buildIcs({
      uid: event.icalUid,
      start: event.range.start,
      end: event.range.end,
      summary: `${minutes} min call with ${this.deps.host.name}`,
      description: `Join: ${event.meetingUrl}`,
      url: event.meetingUrl,
      reminderMinutes: 15,
    });
  }

  /** Claims every block or none. Keys expire on their own once the calendar is the record. */
  private async claim(keys: readonly string[]): Promise<void> {
    const results = await Promise.all(keys.map((key) => this.deps.store.setIfAbsent(key, '1', SLOT_HOLD_SECONDS)));
    if (results.every(Boolean)) return;
    await this.release(keys.filter((_, i) => results[i]));
    throw new BookingError('SLOT_TAKEN', 'Someone just took that time. Please pick another.');
  }

  private async release(keys: readonly string[]): Promise<void> {
    try {
      await this.deps.store.delete(keys);
    } catch (err) {
      // The keys expire within SLOT_HOLD_SECONDS anyway; log and let the original error surface.
      this.deps.logger.error({ err, keys }, 'failed to release slot lock');
    }
  }

  private async notifyHost(request: BookingRequest, slot: TimeRange, meetingUrl: string): Promise<void> {
    const mailer = this.deps.mailer;
    if (!mailer) return;
    const email = hostNotification(request, slot, meetingUrl, {
      email: this.deps.host.email,
      timeZone: this.deps.rules.timeZone,
    });
    try {
      await mailer.send(email);
    } catch (err) {
      // The booking stands (it is on the calendar and the guest has the invite); only the
      // extra heads-up email failed.
      this.deps.logger.error({ err }, 'host notification email failed');
    }
  }

  private async calendarCall<T>(call: () => Promise<T>): Promise<T> {
    try {
      return await call();
    } catch (err) {
      if (err instanceof UpstreamError) {
        this.deps.logger.error({ err }, 'calendar call failed');
        throw new BookingError('UPSTREAM_FAILED', 'The calendar could not be reached. Please try again shortly.', {
          cause: err,
        });
      }
      throw err;
    }
  }
}
