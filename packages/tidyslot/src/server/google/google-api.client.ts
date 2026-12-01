import { z } from 'zod';
import { UpstreamError } from '../errors';
import type { GoogleCredentials } from '../../types/options';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const TIMEOUT_MS = 8_000;
const EXPIRY_MARGIN_MS = 60_000;

const TokenResponse = z.object({ access_token: z.string(), expires_in: z.number() });

/**
 * Authenticated JSON calls to Google APIs as the host, using the long-lived refresh token
 * minted once by `npx tidyslot-google-auth`. Access tokens are cached until shortly before expiry.
 */
export class GoogleApiClient {
  private accessToken: { value: string; expiresAt: number } | undefined;

  constructor(private readonly credentials: GoogleCredentials) {}

  async request<T>(url: string, init: { method: 'GET' | 'POST'; body?: unknown }, schema: z.ZodType<T>): Promise<T> {
    const token = await this.token();
    const response = await this.fetchJson(url, {
      method: init.method,
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: init.body === undefined ? null : JSON.stringify(init.body),
    });
    const parsed = schema.safeParse(response);
    if (!parsed.success) throw new UpstreamError('google', `unexpected response from ${url}`, { cause: parsed.error });
    return parsed.data;
  }

  private async token(): Promise<string> {
    if (this.accessToken && this.accessToken.expiresAt > Date.now()) return this.accessToken.value;
    const body = new URLSearchParams({
      client_id: this.credentials.clientId,
      client_secret: this.credentials.clientSecret,
      refresh_token: this.credentials.refreshToken,
      grant_type: 'refresh_token',
    });
    const raw = await this.fetchJson(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const parsed = TokenResponse.safeParse(raw);
    if (!parsed.success) throw new UpstreamError('google', 'token refresh returned no access token', { cause: parsed.error });
    this.accessToken = {
      value: parsed.data.access_token,
      expiresAt: Date.now() + parsed.data.expires_in * 1000 - EXPIRY_MARGIN_MS,
    };
    return this.accessToken.value;
  }

  private async fetchJson(url: string, init: RequestInit): Promise<unknown> {
    let response: Response;
    try {
      response = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' });
    } catch (err) {
      throw new UpstreamError('google', `request to ${url} failed`, { cause: err });
    }
    const text = await response.text();
    if (!response.ok) {
      throw new UpstreamError('google', `${response.status} from ${url}: ${text.slice(0, 500)}`, {
        status: response.status,
      });
    }
    try {
      return text ? (JSON.parse(text) as unknown) : {};
    } catch (err) {
      throw new UpstreamError('google', `non-JSON response from ${url}`, { cause: err });
    }
  }
}
