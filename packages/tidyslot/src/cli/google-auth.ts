/**
 * `npx tidyslot-google-auth` — one-time setup. Signs in to Google as the calendar owner and saves
 * the refresh token to ./.env.local as GOOGLE_REFRESH_TOKEN. Reads GOOGLE_CLIENT_ID and
 * GOOGLE_CLIENT_SECRET (a "Desktop app" OAuth client) from .env.local or the shell.
 * Pass --no-gmail to skip the Gmail send permission (if you set sendHostEmail: false).
 */
import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { loadEnvFile } from 'node:process';

const PORT = 53682;
const ENV_FILE = '.env.local';
const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.freebusy',
  ...(process.argv.includes('--no-gmail') ? [] : ['https://www.googleapis.com/auth/gmail.send']),
];

/** Opens a URL in the default browser on macOS, Windows or Linux; failures just leave the printed link. */
function openInBrowser(url: string): void {
  if (process.platform === 'darwin') execFile('open', [url], () => undefined);
  else if (process.platform === 'win32') execFile('cmd', ['/c', 'start', '', url], () => undefined);
  else execFile('xdg-open', [url], () => undefined);
}

try {
  loadEnvFile(ENV_FILE);
} catch {
  // No .env.local; fall back to variables already in the shell.
}

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local first.');
  process.exit(1);
}

const state = randomBytes(16).toString('hex');
const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
authUrl.search = new URLSearchParams({
  client_id: clientId,
  redirect_uri: REDIRECT_URI,
  response_type: 'code',
  scope: SCOPES.join(' '),
  access_type: 'offline',
  prompt: 'consent',
  state,
}).toString();

interface TokenResponse {
  refresh_token?: string;
  error?: string;
  error_description?: string;
}

/** Sets GOOGLE_REFRESH_TOKEN in .env.local, replacing any earlier value. */
function saveRefreshToken(token: string): void {
  let contents = '';
  try {
    contents = readFileSync(ENV_FILE, 'utf8');
  } catch {
    // No file yet; it is created below.
  }
  const line = `GOOGLE_REFRESH_TOKEN=${token}`;
  const next = /^GOOGLE_REFRESH_TOKEN=.*$/m.test(contents)
    ? contents.replace(/^GOOGLE_REFRESH_TOKEN=.*$/m, line)
    : `${contents.trimEnd()}\n${line}\n`;
  writeFileSync(ENV_FILE, next, { mode: 0o600 });
}

async function exchange(code: string): Promise<TokenResponse> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId ?? '',
      client_secret: clientSecret ?? '',
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code',
    }),
    signal: AbortSignal.timeout(15_000),
  });
  return (await response.json()) as TokenResponse;
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', REDIRECT_URI);
  if (url.pathname !== '/callback') {
    res.writeHead(404).end();
    return;
  }
  const code = url.searchParams.get('code');
  if (url.searchParams.get('state') !== state || !code) {
    res.writeHead(400).end('Sign-in failed or was cancelled. Check the terminal.');
    console.error('Sign-in failed:', url.searchParams.get('error') ?? 'state mismatch');
    server.close();
    process.exitCode = 1;
    return;
  }
  exchange(code)
    .then((tokens) => {
      if (!tokens.refresh_token) {
        throw new Error(tokens.error_description ?? tokens.error ?? 'no refresh_token in response');
      }
      res.writeHead(200, { 'content-type': 'text/plain' }).end('Done. You can close this tab and return to the terminal.');
      saveRefreshToken(tokens.refresh_token);
      console.log(`\nSaved GOOGLE_REFRESH_TOKEN to ${ENV_FILE}. Add it to the Vercel project too.`);
    })
    .catch((err: unknown) => {
      res.writeHead(500).end('Token exchange failed. Check the terminal.');
      console.error('Token exchange failed:', err);
      process.exitCode = 1;
    })
    .finally(() => server.close());
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('Opening Google sign-in. Sign in as the calendar owner and allow access.\n');
  console.log(`If no browser opens, visit:\n${authUrl.toString()}\n`);
  openInBrowser(authUrl.toString());
});
