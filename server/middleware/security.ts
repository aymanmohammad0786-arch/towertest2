import { createHash, randomUUID } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { MAX_BODY_BYTES } from '../validation/registration.js';

export function createRequestId(): string {
  return randomUUID().slice(0, 12);
}

/**
 * Safe structured logger — NEVER logs names, emails, phones, payloads, tokens, or secrets.
 */
export function logSecurityEvent(entry: {
  requestId: string;
  method: string;
  path: string;
  status: number;
  event: string;
  durationMs: number;
}): void {
  console.info(JSON.stringify({ ts: new Date().toISOString(), ...entry }));
}

export function isHostAllowed(req: IncomingMessage): boolean {
  const host = req.headers.host;
  if (!host || typeof host !== 'string') return false;
  // Reject malformed host headers (whitespace, slashes, credentials, etc.)
  if (!/^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(host)) return false;

  const isProd = process.env.NODE_ENV === 'production';
  const allowedHosts = (process.env.ALLOWED_HOSTS ?? '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  // Also derive allowed hostnames from ALLOWED_ORIGINS
  const originHosts = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => {
      try {
        return new URL(o.trim()).host.toLowerCase();
      } catch {
        return '';
      }
    })
    .filter(Boolean);

  const normalized = host.toLowerCase();
  const hostNoPort = normalized.split(':')[0] ?? '';

  if (isProd) {
    const allAllowed = new Set([...allowedHosts, ...originHosts]);
    if (allAllowed.size === 0) return false;
    return allAllowed.has(normalized) || allAllowed.has(hostNoPort);
  }

  // Dev allows localhost/127.0.0.1 and any configured host
  if (hostNoPort === 'localhost' || hostNoPort === '127.0.0.1') return true;
  return allowedHosts.includes(normalized) || originHosts.includes(normalized);
}

export function getTrustedClientIp(req: IncomingMessage): string {
  const trustProxy = process.env.TRUST_PROXY === 'true';
  if (trustProxy) {
    const vercelIp = req.headers['x-vercel-forwarded-for'];
    if (typeof vercelIp === 'string' && vercelIp.trim()) {
      return vercelIp.split(',')[0]?.trim() || 'unknown';
    }
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.trim()) {
      return forwarded.split(',')[0]?.trim() || 'unknown';
    }
  }
  return req.socket.remoteAddress ?? 'unknown';
}

export function hashClientIp(req: IncomingMessage): string {
  const ip = getTrustedClientIp(req);
  return createHash('sha256').update(ip).digest('hex').slice(0, 24);
}

export function isOriginAllowed(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  const isProd = process.env.NODE_ENV === 'production';
  const configured = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (isProd) {
    if (!origin || configured.length === 0) return false;
    return configured.includes(origin);
  }

  // In development, allow requests without Origin (curl/same-origin) or matching localhost/configured origins
  if (!origin) return true;
  if (configured.includes(origin)) return true;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

export function isJsonContentType(req: IncomingMessage): boolean {
  const ct = req.headers['content-type'];
  if (!ct || typeof ct !== 'string') return false;
  return ct.toLowerCase().split(';')[0]?.trim() === 'application/json';
}

export async function verifyTurnstileToken(token: string, req: IncomingMessage): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const isProd = process.env.NODE_ENV === 'production';

  if (!secret) {
    return !isProd;
  }
  if (!token) return false;

  const remoteIp = getTrustedClientIp(req);
  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (remoteIp && remoteIp !== 'unknown') form.set('remoteip', remoteIp);

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) return false;
  const json = (await res.json()) as { success?: boolean };
  return json.success === true;
}

export function readJsonBodyWithLimit(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const contentLength = Number(req.headers['content-length'] ?? 0);
    if (contentLength > MAX_BODY_BYTES) {
      reject(new Error('PAYLOAD_TOO_LARGE'));
      return;
    }

    const chunks: Buffer[] = [];
    let total = 0;

    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        req.destroy();
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        if (!text) {
          resolve({});
          return;
        }
        resolve(JSON.parse(text));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', () => reject(new Error('READ_ERROR')));
  });
}
