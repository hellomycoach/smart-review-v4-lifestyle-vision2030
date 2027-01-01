import { NextRequest, NextResponse } from 'next/server';
import { serverConfig } from '@/lib/config';
import {
  MANAGER_COOKIE_NAME,
  checkRateLimit,
  clearFailedAttempts,
  getClientIp,
  getVerifiedManagerSession,
  recordFailedAttempt,
  signSessionToken,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

const MANAGER_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function extractStringField(value: unknown, fallback: string = ''): string {
  if (typeof value === 'object' && value !== null) {
    const obj = value as Record<string, unknown>;
    return String(obj.instance_name || obj.restaurant_name || obj.Id || fallback).trim();
  }
  return String(value ?? fallback).trim();
}

// Check current signed manager/admin session
export async function GET(request: NextRequest) {
  const session = getVerifiedManagerSession(request);
  if (!session) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 200, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        email: session.email,
        instance_name: session.instance_name,
        restaurant_name: session.restaurant_name,
        role: session.role,
      },
    },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}

// Authenticate manager via n8n webhook and issue HMAC-signed HttpOnly session cookie
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Requête invalide' },
        { status: 400 }
      );
    }

    const cleanEmail = String(body.email || '').trim().toLowerCase();
    const cleanPassword = String(body.password || '').trim();

    if (!cleanEmail || !cleanPassword || cleanEmail.length > 254 || cleanPassword.length > 128) {
      return NextResponse.json(
        { success: false, error: 'Email et mot de passe requis' },
        { status: 400 }
      );
    }

    const rateKey = `mgr:${getClientIp(request)}:${cleanEmail}`;
    const limit = checkRateLimit(rateKey, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives. Réessayez dans ${Math.ceil(limit.retryAfterSeconds / 60)} min.`,
        },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const res = await fetch(serverConfig.n8n.webhookUrl('login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: 'Service d’authentification indisponible' },
        { status: 502 }
      );
    }

    const raw = await res.json();
    const data = Array.isArray(raw) ? raw[0] : raw;

    if (!data || !data.success || !data.user) {
      recordFailedAttempt(rateKey, 15 * 60 * 1000);
      return NextResponse.json(
        { success: false, error: data?.error || 'Identifiants incorrects' },
        { status: 401 }
      );
    }

    clearFailedAttempts(rateKey);

    const instanceName = extractStringField(data.user.instance_name);
    const restaurantName = extractStringField(data.user.restaurant_name, instanceName);
    const userEmail = String(data.user.email || cleanEmail).trim().toLowerCase();
    const emailDomain = userEmail.split('@')[1] || '';
    const isAdminDomain = serverConfig.adminEmailDomains.includes(emailDomain);
    const role: 'admin' | 'manager' =
      data.user.role === 'admin' || isAdminDomain ? 'admin' : 'manager';

    const userPayload = {
      email: userEmail,
      instance_name: instanceName,
      restaurant_name: restaurantName,
      role,
    };

    const tokenValue = signSessionToken({
      scope: 'manager',
      ...userPayload,
      exp: Date.now() + MANAGER_SESSION_TTL_SECONDS * 1000,
    });

    const response = NextResponse.json({
      success: true,
      user: userPayload,
    });

    response.cookies.set(MANAGER_COOKIE_NAME, tokenValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: MANAGER_SESSION_TTL_SECONDS,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('[auth/manager] Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur de connexion au serveur' },
      { status: 500 }
    );
  }
}

// Clear manager session cookie
export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(MANAGER_COOKIE_NAME);
  return response;
}
