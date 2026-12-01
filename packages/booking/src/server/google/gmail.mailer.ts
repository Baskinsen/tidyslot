import { z } from 'zod';
import { encodeMimeMessage } from '../../core/mime.util';
import type { GoogleApiClient } from './google-api.client';
import type { Mailer, OutgoingEmail } from '../../types/calendar';

const SEND_URL = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';
const SendResponse = z.object({ id: z.string() });

/** Sends plain-text mail from the host's own Gmail account (Gmail fills in the From address). */
export class GmailMailer implements Mailer {
  constructor(private readonly api: GoogleApiClient) {}

  async send(email: OutgoingEmail): Promise<void> {
    const raw = encodeMimeMessage({ to: email.to, subject: email.subject, text: email.text });
    await this.api.request(SEND_URL, { method: 'POST', body: { raw } }, SendResponse);
  }
}
