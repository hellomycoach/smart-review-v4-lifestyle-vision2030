import { NextRequest, NextResponse } from 'next/server';
import { serverConfig } from '@/lib/config';
import { getVerifiedManagerSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const session = getVerifiedManagerSession(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: 'Authentification Manager requise' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Requête invalide' }, { status: 400 });
    }

    const restaurantId = body.restaurant_id;
    const rewardOffer = String(body.reward_offer || '').trim();

    if (!restaurantId || !rewardOffer || rewardOffer.length > 200) {
      return NextResponse.json(
        { success: false, error: 'restaurant_id et reward_offer valides requis' },
        { status: 400 }
      );
    }

    const res = await fetch(serverConfig.n8n.webhookUrl('updateReward'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        restaurant_id: restaurantId,
        reward_offer: rewardOffer,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: 'Échec de mise à jour sur n8n' },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, reward_offer: rewardOffer });
  } catch (err) {
    console.error('[api/admin/reward] Error:', err);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}
