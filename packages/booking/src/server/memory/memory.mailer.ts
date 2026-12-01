import type { Mailer, OutgoingEmail } from '../../types/calendar';

/** Keeps mail in memory instead of sending it (local development and tests). */
export class MemoryMailer implements Mailer {
  readonly sent: OutgoingEmail[] = [];

  async send(email: OutgoingEmail): Promise<void> {
    this.sent.push(email);
  }
}
