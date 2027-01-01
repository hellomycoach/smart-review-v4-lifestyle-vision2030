import { NextRequest, NextResponse } from 'next/server';
import { serverConfig } from '@/lib/config';
import { sanitizeInstanceName } from '@/lib/nocodb';
import { checkRateLimit, getClientIp, recordFailedAttempt } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const rateKey = `cashier-stamp:${getClientIp(request)}`;
    const limit = checkRateLimit(rateKey, 60, 15 * 60 * 1000);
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

    const cleanInstance = sanitizeInstanceName(body.instance);
    const cleanPhone = String(body.phone || '').replace(/[^0-9]/g, '');

    if (!cleanInstance || cleanPhone.length < 6 || cleanPhone.length > 20) {
      return NextResponse.json(
        { success: false, error: 'Numéro de téléphone ou instance invalide' },
        { status: 400 }
      );
    }

    recordFailedAttempt(rateKey, 15 * 60 * 1000);

    const res = await fetch(serverConfig.n8n.webhookUrl('cashierStamp'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instance: cleanInstance,
        isCashier: true,
        data: {
          key: { remoteJid: `${cleanPhone}@s.whatsapp.net` },
          message: { conversation: 'Tampon du jour' },
        },
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: 'Erreur de communication avec le serveur' },
        { status: 502 }
      );
    }

    const rawData = await res.json();
    const dataItem = Array.isArray(rawData) ? rawData[0] : rawData;
    const cleanData = dataItem && dataItem.json ? dataItem.json : dataItem;

    if (cleanData?.success === false) {
      return NextResponse.json({
        success: false,
        error: cleanData?.message || cleanData?.error || 'Client inconnu',
      });
    }

    return NextResponse.json({
      success: true,
      isVIPWinner: cleanData?.isVIPWinner === true || cleanData?.isVIPWinner === 'true',
    });
  } catch (err) {
    console.error('[api/cashier/stamp] Error:', err);
    return NextResponse.json({ success: false, error: 'Erreur technique' }, { status: 500 });
  }
}
