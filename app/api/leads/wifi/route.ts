import { NextRequest, NextResponse } from 'next/server';
import { serverConfig } from '@/lib/config';
import { sanitizeInstanceName } from '@/lib/nocodb';
import { checkRateLimit, getClientIp, recordFailedAttempt } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const rateKey = `wifi-lead:${getClientIp(request)}`;
    const limit = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: 'Trop de requêtes' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Requête invalide' }, { status: 400 });
    }

    const clientPhone = String(body.client_phone || '').trim().slice(0, 30);
    const instanceName = sanitizeInstanceName(body.instance_name);
    const source = String(body.source || 'WiFi').slice(0, 40);

    if (!clientPhone || clientPhone.length < 6 || !instanceName) {
      return NextResponse.json(
        { success: false, error: 'Numéro de téléphone ou instance invalide' },
        { status: 400 }
      );
    }

    recordFailedAttempt(rateKey, 15 * 60 * 1000);

    await fetch(serverConfig.n8n.webhookUrl('wifiLead'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_phone: clientPhone,
        instance_name: instanceName,
        source,
      }),
      signal: AbortSignal.timeout(8000),
    }).catch((e) => console.error('[api/leads/wifi] n8n relay failed:', e));

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[api/leads/wifi] Error:', err);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}
