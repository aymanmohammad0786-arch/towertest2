export const RETENTION_SECONDS = 30 * 24 * 60 * 60; // 30 days
export const RATE_LIMIT_MAX = 8;
export const RATE_LIMIT_WINDOW_SECONDS = 15 * 60; // 15 minutes

export interface RegistrationRecord {
  floor: number;
  fullName: string;
  email: string;
  phone?: string;
  createdAt: string;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
}

export interface RegistrationStore {
  readonly mode: 'redis' | 'memory';
  checkRateLimit(ip: string): Promise<RateLimitResult>;
  /**
   * Atomically registers a floor if not already claimed.
   * Returns `true` if this request won the floor, `false` if already registered.
   */
  claimFloor(record: RegistrationRecord): Promise<boolean>;
  getRegisteredFloors(floors: number[]): Promise<Record<number, 'Registered'>>;
}

function floorKey(floor: number): string {
  return `marina:reg:floor:${floor}`;
}

function rateLimitKey(ipHash: string): string {
  return `marina:rl:ip:${ipHash}`;
}

async function redisCommand(
  url: string,
  token: string,
  command: Array<string | number>
): Promise<unknown> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  if (!res.ok) {
    throw new Error(`Redis REST error: ${res.status}`);
  }
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) {
    throw new Error(`Redis command error`);
  }
  return data.result;
}

export class UpstashRedisStore implements RegistrationStore {
  readonly mode = 'redis' as const;

  constructor(
    private readonly url: string,
    private readonly token: string
  ) {}

  async checkRateLimit(ipKey: string): Promise<RateLimitResult> {
    const key = rateLimitKey(ipKey);
    const countRaw = await redisCommand(this.url, this.token, ['INCR', key]);
    const count = typeof countRaw === 'number' ? countRaw : Number(countRaw);
    if (count === 1) {
      await redisCommand(this.url, this.token, ['EXPIRE', key, RATE_LIMIT_WINDOW_SECONDS]);
    }
    return {
      allowed: count <= RATE_LIMIT_MAX,
      remaining: Math.max(0, RATE_LIMIT_MAX - count),
    };
  }

  async claimFloor(record: RegistrationRecord): Promise<boolean> {
    const key = floorKey(record.floor);
    const value = JSON.stringify(record);
    // Atomic SET key value NX EX 2592000 — prevents simultaneous duplicate registrations
    const result = await redisCommand(this.url, this.token, [
      'SET',
      key,
      value,
      'NX',
      'EX',
      RETENTION_SECONDS,
    ]);
    return result === 'OK';
  }

  async getRegisteredFloors(floors: number[]): Promise<Record<number, 'Registered'>> {
    const out: Record<number, 'Registered'> = {};
    if (floors.length === 0) return out;
    const keys = floors.map(floorKey);
    const result = await redisCommand(this.url, this.token, ['MGET', ...keys]);
    if (Array.isArray(result)) {
      floors.forEach((lvl, idx) => {
        if (result[idx] !== null && result[idx] !== undefined) {
          out[lvl] = 'Registered';
        }
      });
    }
    return out;
  }
}

export class InMemoryStore implements RegistrationStore {
  readonly mode = 'memory' as const;
  private readonly floors = new Map<number, { record: RegistrationRecord; expiresAt: number }>();
  private readonly rateLimits = new Map<string, { count: number; resetAt: number }>();

  async checkRateLimit(ipKey: string): Promise<RateLimitResult> {
    const now = Date.now();
    const existing = this.rateLimits.get(ipKey);
    if (!existing || existing.resetAt <= now) {
      this.rateLimits.set(ipKey, {
        count: 1,
        resetAt: now + RATE_LIMIT_WINDOW_SECONDS * 1000,
      });
      return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
    }
    existing.count += 1;
    return {
      allowed: existing.count <= RATE_LIMIT_MAX,
      remaining: Math.max(0, RATE_LIMIT_MAX - existing.count),
    };
  }

  async claimFloor(record: RegistrationRecord): Promise<boolean> {
    const now = Date.now();
    const existing = this.floors.get(record.floor);
    if (existing && existing.expiresAt > now) {
      return false;
    }
    this.floors.set(record.floor, {
      record,
      expiresAt: now + RETENTION_SECONDS * 1000,
    });
    return true;
  }

  async getRegisteredFloors(floors: number[]): Promise<Record<number, 'Registered'>> {
    const now = Date.now();
    const out: Record<number, 'Registered'> = {};
    for (const lvl of floors) {
      const existing = this.floors.get(lvl);
      if (existing && existing.expiresAt > now) {
        out[lvl] = 'Registered';
      }
    }
    return out;
  }
}

let singletonStore: RegistrationStore | null = null;

export function getRegistrationStore(): RegistrationStore | null {
  if (singletonStore) return singletonStore;
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  const isProd = process.env.NODE_ENV === 'production';

  if (url && token) {
    singletonStore = new UpstashRedisStore(url, token);
    return singletonStore;
  }
  if (isProd) {
    // Refuse to fall back silently in production
    return null;
  }
  singletonStore = new InMemoryStore();
  return singletonStore;
}
