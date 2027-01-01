import { NextRequest, NextResponse } from 'next/server';
import { serverConfig } from '@/lib/config';
import { sanitizeInstanceName } from '@/lib/nocodb';
import { checkRateLimit, getClientIp, recordFailedAttempt } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const rateKey = `card-email:${getClientIp(request)}`;
    const limit = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: 'Trop de requêtes, réessayez plus tard.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Requête invalide' }, { status: 400 });
    }

    const clientPhone = String(body.client_phone || '').replace(/[^0-9+]/g, '').slice(0, 24);
    const instanceName = sanitizeInstanceName(body.instance_name);
    const email = String(body.email || '').trim().toLowerCase();

    if (!clientPhone || !instanceName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Téléphone, établissement ou email invalide' },
        { status: 400 }
      );
    }

    recordFailedAttempt(rateKey, 15 * 60 * 1000);

    const res = await fetch(serverConfig.n8n.webhookUrl('saveCardEmail'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_phone: clientPhone,
        instance_name: instanceName,
        email,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: 'Service temporairement indisponible' },
        { status: 502 }
      );
    }

    const data = await res.json().catch(() => ({ success: true }));
    return NextResponse.json(data);
  } catch (err) {
    console.error('[api/card/email] Error:', err);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}
