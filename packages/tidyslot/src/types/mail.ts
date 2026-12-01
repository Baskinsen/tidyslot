export interface MimeMessage {
  /** Omit to let the sending service fill it in. */
  readonly from?: { readonly name: string; readonly email: string };
  readonly to: string;
  readonly subject: string;
  readonly text: string;
}
