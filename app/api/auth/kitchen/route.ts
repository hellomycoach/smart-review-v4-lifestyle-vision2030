import { NextRequest, NextResponse } from 'next/server';
import { serverConfig } from '@/lib/config';
import { fetchNocoRecords, sanitizeInstanceName } from '@/lib/nocodb';
import {
  KDS_COOKIE_PREFIX,
  checkRateLimit,
  clearFailedAttempts,
  getClientIp,
  getVerifiedKdsSession,
  recordFailedAttempt,
  safeEqualString,
  signSessionToken,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

// Verify whether the current KDS session cookie is valid (HMAC-signed)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cleanInstance = sanitizeInstanceName(searchParams.get('instance'));

  if (!cleanInstance) {
    return NextResponse.json({ authenticated: false }, { status: 400 });
  }

  const session = getVerifiedKdsSession(request, cleanInstance);
  return NextResponse.json(
    { authenticated: Boolean(session), instance: cleanInstance },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}

// Server-side PIN verification with rate-limiting and timing-safe comparison
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Requête invalide' },
        { status: 400 }
      );
    }

    const cleanInstance = sanitizeInstanceName(body.instance);
    const cleanPin = String(body.pin || '').trim();

    if (!cleanInstance || !cleanPin || cleanPin.length > 16) {
      return NextResponse.json(
        { success: false, message: 'Instance ou code PIN manquant' },
        { status: 400 }
      );
    }

    // Brute-force protection (5 failed attempts / 15 min per IP + instance)
    const rateKey = `kds:${getClientIp(request)}:${cleanInstance}`;
    const limit = checkRateLimit(rateKey, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Trop de tentatives. Réessayez dans ${Math.ceil(limit.retryAfterSeconds / 60)} min.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    // 1. Fetch official restaurant PIN from NocoDB
    let expectedPin: string | null = null;
    const { ok, records } = await fetchNocoRecords<{ kitchen_pin?: string | number }>(
      serverConfig.tables.restaurants,
      { where: `(instance_name,eq,${cleanInstance})`, limit: 1 }
    );

    if (ok && records.length > 0 && records[0].kitchen_pin) {
      expectedPin = String(records[0].kitchen_pin).trim();
    } else {
      // Optional env-configured fallback only when NocoDB has no PIN / is unreachable
      const fallbackMap = serverConfig.defaultKdsPins;
      if (fallbackMap[cleanInstance]) {
        expectedPin = fallbackMap[cleanInstance];
      }
    }

    if (!expectedPin) {
      return NextResponse.json(
        { success: false, message: 'Code PIN non configuré pour cet établissement' },
        { status: 503 }
      );
    }

    // 2. Constant-time comparison
    if (!safeEqualString(cleanPin, expectedPin)) {
      recordFailedAttempt(rateKey, 15 * 60 * 1000);
      return NextResponse.json(
        { success: false, message: 'Code PIN incorrect' },
        { status: 401 }
      );
    }

    clearFailedAttempts(rateKey);

    const tokenValue = signSessionToken({
      scope: 'kds',
      instance: cleanInstance,
      exp: Date.now() + SESSION_TTL_SECONDS * 1000,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Accès Cuisine Autorisé',
      instance: cleanInstance,
    });

    response.cookies.set(`${KDS_COOKIE_PREFIX}${cleanInstance}`, tokenValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_TTL_SECONDS,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('[auth/kitchen] Server error:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}

// Lock / logout KDS session
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cleanInstance = sanitizeInstanceName(searchParams.get('instance'));

  const response = NextResponse.json({ success: true, message: 'KDS verrouillé' });
  if (cleanInstance) {
    response.cookies.delete(`${KDS_COOKIE_PREFIX}${cleanInstance}`);
  }
  return response;
}
