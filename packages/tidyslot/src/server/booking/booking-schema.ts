import { z } from 'zod';
import { FIELD_LIMITS } from '../../core/defaults';
import { isValidTimeZone } from '../../core/time.util';

/** A `length` query/body value that must be one of the host's configured lengths. */
export function meetingLengthSchema(lengths: readonly number[]) {
  return z.coerce.number().refine((n) => lengths.includes(n), `length must be one of ${lengths.join(', ')}`);
}

export function bookingRequestSchema(lengths: readonly number[]) {
  return z.object({
    start: z.iso.datetime(),
    length: meetingLengthSchema(lengths),
    name: z.string().trim().min(1, 'Please add your name').max(FIELD_LIMITS.name),
    email: z.email('Please enter a valid email').max(FIELD_LIMITS.email),
    note: z.string().trim().max(FIELD_LIMITS.note).default(''),
    timeZone: z.string().refine(isValidTimeZone, 'Unknown time zone'),
    /** Honeypot: humans never see this field, so anything in it marks a bot. */
    website: z.string().max(0).optional(),
  });
}
