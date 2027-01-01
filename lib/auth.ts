import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { serverConfig } from './config';
import { sanitizeInstanceName } from './nocodb';

export const KDS_COOKIE_PREFIX = 'sr_kds_auth_';
export const MANAGER_COOKIE_NAME = 'sr_mgr_auth';

export interface KdsSessionPayload {
  scope: 'kds';
  instance: string;
  exp: number;
}

export interface ManagerSessionPayload {
  scope: 'manager';
  email: string;
  instance_name: string;
  restaurant_name: string;
  role: 'admin' | 'manager';
  exp: number;
}

export type SessionPayload = KdsSessionPayload | ManagerSessionPayload;

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

function computeSignature(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', serverConfig.sessionSecret)
    .update(encodedPayload)
    .digest('base64url');
}

/**
 * Create an HMAC-SHA256 signed session token (payload.signature).
 */
export function signSessionToken(payload: SessionPayload): string {
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = computeSignature(encoded);
  return `${encoded}.${sig}`;
}

/**
 * Verify signature (timing-safe) and expiration of a signed session token.
 */
export function verifySessionToken<T extends SessionPayload>(
  token: string | undefined | null,
  expectedScope: T['scope']
): T | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = computeSignature(encoded);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(encoded)) as SessionPayload;
    if (!parsed || parsed.scope !== expectedScope) return null;
    if (typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return null;
    return parsed as T;
  } catch {
    return null;
  }
}

/**
 * Constant-time string comparison for PINs / secrets.
 */
export function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verify KDS session cookie for a specific restaurant instance.
 */
export function getVerifiedKdsSession(
  request: NextRequest,
  instance: string
): KdsSessionPayload | null {
  const cleanInstance = sanitizeInstanceName(instance);
  if (!cleanInstance) return null;
  const cookieVal = request.cookies.get(`${KDS_COOKIE_PREFIX}${cleanInstance}`)?.value;
  const session = verifySessionToken<KdsSessionPayload>(cookieVal, 'kds');
  if (!session || session.instance !== cleanInstance) return null;
  return session;
}

/**
 * Verify Manager/Admin session cookie.
 */
export function getVerifiedManagerSession(
  request: NextRequest
): ManagerSessionPayload | null {
  const cookieVal = request.cookies.get(MANAGER_COOKIE_NAME)?.value;
  return verifySessionToken<ManagerSessionPayload>(cookieVal, 'manager');
}

/**
 * Simple in-memory sliding-window rate limiter for auth endpoints (PIN / Login).
 */
interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();

export function checkRateLimit(
  key: string,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = rateLimitStore.get(key);

  if (!bucket || now > bucket.resetAt) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (bucket.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedAttempt(
  key: string,
  windowMs: number = 15 * 60 * 1000
): void {
  const now = Date.now();
  const bucket = rateLimitStore.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
  } else {
    bucket.count += 1;
  }

  // Opportunistic cleanup to prevent unbounded memory growth
  if (rateLimitStore.size > 2000) {
    rateLimitStore.forEach((v, k) => {
      if (now > v.resetAt) rateLimitStore.delete(k);
    });
  }
}

export function clearFailedAttempts(key: string): void {
  rateLimitStore.delete(key);
}

export function getClientIp(request: NextRequest | Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}
