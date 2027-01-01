import { NextRequest, NextResponse } from 'next/server';
import { serverConfig } from '@/lib/config';
import { sanitizeInstanceName } from '@/lib/nocodb';
import { checkRateLimit, getClientIp, recordFailedAttempt } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const MAX_BASE64_LENGTH = 10 * 1024 * 1024; // ~7.5MB binary image cap

export async function POST(request: NextRequest) {
  try {
    // Rate limit AI vision scans to prevent abuse / LLM quota drain (10 scans / 15 min per IP)
    const rateKey = `ai-vision:${getClientIp(request)}`;
    const limit = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: 'Limite de scans atteinte, réessayez plus tard.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Requête invalide' }, { status: 400 });
    }

    const imageBase64 = String(body.image_base64 || body.data || '').trim();
    if (!imageBase64 || imageBase64.length > MAX_BASE64_LENGTH) {
      return NextResponse.json(
        { success: false, error: 'Image manquante ou trop volumineuse (max 7 Mo)' },
        { status: 400 }
      );
    }

    const clientPhone = String(body.client_phone || body.phone || '').trim().slice(0, 30);
    const clientEmail = String(body.client_email || '').trim().slice(0, 120);
    const instance = sanitizeInstanceName(body.instance);
    const language = ['ar', 'fr', 'en'].includes(body.language) ? body.language : 'en';
    const fitnessLevel = String(body.fitness_level || 'intermediate').slice(0, 30);
    const userNotes = String(body.user_notes || '').slice(0, 300);

    recordFailedAttempt(rateKey, 15 * 60 * 1000);

    const res = await fetch(serverConfig.n8n.webhookUrl('aiFoodVision'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_base64: imageBase64,
        data: imageBase64,
        phone: clientPhone,
        client_phone: clientPhone,
        client_email: clientEmail,
        fitness_level: fitnessLevel,
        user_notes: userNotes,
        language,
        instance,
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: 'Analyse IA temporairement indisponible' },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error('[api/ai/food-vision] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de l’analyse IA' },
      { status: 500 }
    );
  }
}
