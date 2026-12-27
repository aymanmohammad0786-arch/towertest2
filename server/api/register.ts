import { readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import {
  createRequestId,
  hashClientIp,
  isHostAllowed,
  isJsonContentType,
  isOriginAllowed,
  logSecurityEvent,
  readJsonBodyWithLimit,
  verifyTurnstileToken,
} from '../middleware/security.js';
import {
  RATE_LIMIT_WINDOW_SECONDS,
  getRegistrationStore,
} from '../services/registrationStore.js';
import { createRegistrationSchema } from '../validation/registration.js';

interface FloorsRange {
  min: number;
  max: number;
  levels: number[];
}

async function getFloorRange(): Promise<FloorsRange> {
  try {
    const raw = await readFile(path.join(process.cwd(), 'public', 'floors.json'), 'utf8');
    const parsed = JSON.parse(raw) as { firstLevel?: number; lines?: unknown[] };
    const firstLevel = typeof parsed.firstLevel === 'number' ? parsed.firstLevel : 1;
    const count = Array.isArray(parsed.lines) ? Math.floor(parsed.lines.length / 2) : 18;
    const levels = Array.from({ length: Math.max(1, count) }, (_, i) => firstLevel + i);
    return {
      min: levels[0] ?? 1,
      max: levels[levels.length - 1] ?? 18,
      levels,
    };
  } catch {
    const levels = Array.from({ length: 18 }, (_, i) => i + 1);
    return { min: 1, max: 18, levels };
  }
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: Record<string, unknown>,
  extraHeaders?: Record<string, string>
): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Vary', 'Origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(body));
}

export async function handleGetRegistrations(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const started = Date.now();
  const requestId = createRequestId();

  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    logSecurityEvent({ requestId, method: req.method ?? 'UNKNOWN', path: '/api/registrations', status: 405, event: 'method_not_allowed', durationMs: Date.now() - started });
    return;
  }

  if (!isHostAllowed(req)) {
    sendJson(res, 400, { error: 'Invalid host header.' });
    logSecurityEvent({ requestId, method: 'GET', path: '/api/registrations', status: 400, event: 'invalid_host', durationMs: Date.now() - started });
    return;
  }

  const store = getRegistrationStore();
  if (!store) {
    sendJson(res, 503, { error: 'Registration service is not configured.' });
    logSecurityEvent({ requestId, method: 'GET', path: '/api/registrations', status: 503, event: 'store_unconfigured', durationMs: Date.now() - started });
    return;
  }

  const range = await getFloorRange();
  const statuses = await store.getRegisteredFloors(range.levels);
  sendJson(res, 200, { statuses });
  logSecurityEvent({ requestId, method: 'GET', path: '/api/registrations', status: 200, event: 'ok', durationMs: Date.now() - started });
}

export async function handlePostRegister(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const started = Date.now();
  const requestId = createRequestId();
  const done = (status: number, event: string, body: Record<string, unknown>, extraHeaders?: Record<string, string>) => {
    sendJson(res, status, body, extraHeaders);
    logSecurityEvent({ requestId, method: req.method ?? 'UNKNOWN', path: '/api/register', status, event, durationMs: Date.now() - started });
  };

  if (req.method !== 'POST') {
    done(405, 'method_not_allowed', { ok: false, message: 'Method not allowed.' });
    return;
  }

  if (!isHostAllowed(req)) {
    done(400, 'invalid_host', { ok: false, message: 'Invalid host header.' });
    return;
  }

  if (!isOriginAllowed(req)) {
    done(403, 'invalid_origin', { ok: false, message: 'Request origin is not permitted.' });
    return;
  }

  if (!isJsonContentType(req)) {
    done(415, 'unsupported_media_type', { ok: false, message: 'Content-Type must be application/json.' });
    return;
  }

  const store = getRegistrationStore();
  if (!store) {
    done(503, 'store_unconfigured', { ok: false, message: 'Registration service is not configured.' });
    return;
  }

  if (process.env.NODE_ENV === 'production' && !process.env.TURNSTILE_SECRET_KEY) {
    done(503, 'turnstile_unconfigured', { ok: false, message: 'Security verification is not configured.' });
    return;
  }

  const ipKey = hashClientIp(req);
  const rl = await store.checkRateLimit(ipKey);
  if (!rl.allowed) {
    done(
      429,
      'rate_limited',
      { ok: false, message: 'Too many attempts. Please wait 15 minutes before trying again.' },
      { 'Retry-After': String(RATE_LIMIT_WINDOW_SECONDS) }
    );
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBodyWithLimit(req);
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'PAYLOAD_TOO_LARGE') {
      done(413, 'payload_too_large', { ok: false, message: 'Request payload exceeds 10 KB limit.' });
      return;
    }
    done(400, 'invalid_json', { ok: false, message: 'Invalid JSON request body.' });
    return;
  }

  const range = await getFloorRange();
  const schema = createRegistrationSchema(range.min, range.max);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    done(400, 'validation_failed', {
      ok: false,
      message: 'Please check your registration details and try again.',
    });
    return;
  }

  const data = parsed.data;

  // Honeypot trap
  if (data.website && data.website.trim().length > 0) {
    done(400, 'honeypot_triggered', { ok: false, message: 'Unable to process request.' });
    return;
  }

  const turnstileOk = await verifyTurnstileToken(data.turnstileToken ?? '', req);
  if (!turnstileOk) {
    done(403, 'turnstile_failed', { ok: false, message: 'Human verification failed.' });
    return;
  }

  const claimed = await store.claimFloor({
    floor: data.floor,
    fullName: data.fullName,
    email: data.email,
    phone: data.phone || undefined,
    createdAt: new Date().toISOString(),
  });

  if (!claimed) {
    done(409, 'duplicate_floor', {
      ok: false,
      status: 'Registered',
      message: `Level ${data.floor} is already registered.`,
    });
    return;
  }

  done(201, 'registered', {
    ok: true,
    level: data.floor,
    message: `Level ${data.floor} is registered to ${data.fullName}.`,
  });
}
