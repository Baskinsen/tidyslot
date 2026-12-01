import { formatRange } from './format.util';
import type { BookingRequest, TimeRange } from '../types/booking';
import type { OutgoingEmail } from '../types/calendar';

export function eventSummary(request: BookingRequest, hostName: string): string {
  const hostFirst = hostName.split(' ')[0] ?? hostName;
  return `${request.name} × ${hostFirst}: ${request.length} min call`;
}

/** Event body. `source` is the host name of the booking page, e.g. "book.example.com". */
export function eventDescription(request: BookingRequest, range: TimeRange, source?: string): string {
  return [
    request.note ? `Note from ${request.name}:\n${request.note}` : 'No note left.',
    '',
    `Guest's time: ${formatRange(range, request.timeZone)} (${request.timeZone})`,
    ...(source ? [`Booked via ${source}`] : []),
  ].join('\n');
}

export function hostNotification(
  request: BookingRequest,
  range: TimeRange,
  meetingUrl: string,
  host: { email: string; timeZone: string },
): OutgoingEmail {
  return {
    to: host.email,
    subject: `New booking: ${request.name}, ${formatRange(range, host.timeZone)}`,
    text: [
      `${request.name} <${request.email}> booked a ${request.length} minute call.`,
      '',
      `When: ${formatRange(range, host.timeZone)} (${host.timeZone})`,
      `Their time: ${formatRange(range, request.timeZone)} (${request.timeZone})`,
      `Meeting link: ${meetingUrl}`,
      '',
      request.note ? `Note:\n${request.note}` : 'No note left.',
      '',
      'The event is on your calendar and the guest has the invite.',
    ].join('\n'),
  };
}
