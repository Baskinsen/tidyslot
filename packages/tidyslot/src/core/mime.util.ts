import type { MimeMessage } from '../types/mail';

/** RFC 2047 encoded-word, so names and subjects may hold any Unicode. */
function encodeHeader(value: string): string {
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

/** Strips CR/LF so user-supplied text can never inject extra headers. */
function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/** Builds a plain-text RFC 5322 message, base64url-encoded as the Gmail API expects. */
export function encodeMimeMessage(message: MimeMessage): string {
  const from = message.from
    ? [`From: ${encodeHeader(singleLine(message.from.name))} <${singleLine(message.from.email)}>`]
    : [];
  const lines = [
    ...from,
    `To: ${singleLine(message.to)}`,
    `Subject: ${encodeHeader(singleLine(message.subject))}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(message.text, 'utf8').toString('base64'),
  ];
  return Buffer.from(lines.join('\r\n'), 'utf8').toString('base64url');
}
