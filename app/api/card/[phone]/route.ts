import { NextRequest, NextResponse } from 'next/server';
import { serverConfig } from '@/lib/config';
import {
  fetchNocoRecords,
  sanitizeInstanceName,
  sanitizeRestaurantForClient,
} from '@/lib/nocodb';

export const dynamic = 'force-dynamic';

function normalizeKey(val: unknown): string {
  return String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function extractInstance(row: any): string {
  if (!row) return '';
  const raw = row.instance_name || row.restaurant_name || '';
  if (typeof raw === 'object' && raw !== null) {
    return String(raw.instance_name || raw.restaurant_name || '').trim().toLowerCase();
  }
  return String(raw).trim().toLowerCase();
}

/**
 * Server-side loyalty card lookup: returns ONLY the requested customer's own
 * stamps, email, pending coupon, and sanitized restaurant info (never leaks
 * other customers' phone numbers, emails, or coupons to the browser).
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ phone: string }> }
) {
  const { phone } = await context.params;
  const rawPhone = decodeURIComponent(phone || '');
  const cleanPhone = rawPhone.replace(/[^0-9]/g, '');

  if (cleanPhone.length < 6 || cleanPhone.length > 20) {
    return NextResponse.json(
      { success: false, error: 'Numéro de téléphone invalide' },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawInstance = searchParams.get('instance') || '';
  const cleanInstance = sanitizeInstanceName(rawInstance);
  const targetInstKey = normalizeKey(rawInstance);

  try {
    const [restRes, loyaltyRes, couponsRes] = await Promise.all([
      fetchNocoRecords(serverConfig.tables.restaurants, { limit: 100 }),
      fetchNocoRecords(serverConfig.tables.loyalty, { sort: '-Id', limit: 500 }),
      fetchNocoRecords(serverConfig.tables.coupons, { sort: '-Id', limit: 500 }),
    ]);

    // 1. Restaurant info (sanitized)
    let restaurant: Record<string, any> | null = null;
    if (restRes.ok && restRes.records.length > 0) {
      const matchedRest = restRes.records.find((r: any) => {
        const dbKey = normalizeKey(r.instance_name || r.restaurant_name);
        return targetInstKey
          ? dbKey === targetInstKey ||
              dbKey.includes(targetInstKey) ||
              targetInstKey.includes(dbKey)
          : true;
      });
      if (matchedRest) {
        const safe = sanitizeRestaurantForClient(matchedRest);
        restaurant = {
          restaurant_name: safe.restaurant_name || '',
          city: safe.city || '',
          loyalty_reward: safe.loyalty_reward || safe.reward_offer || '',
          max_stamps: Number(safe.max_stamps) || 10,
        };
      }
    }

    // 2. Customer loyalty card (strictly filtered server-side)
    let stampsCount = 0;
    let savedEmail: string | null = null;

    if (loyaltyRes.ok) {
      const matchingCards = loyaltyRes.records.filter((c: any) => {
        const p = String(c.client_phone || '').replace(/[^0-9]/g, '');
        if (!p) return false;
        const phoneMatch = p === cleanPhone || p.endsWith(cleanPhone) || cleanPhone.endsWith(p);
        if (!phoneMatch) return false;
        if (!cleanInstance) return true;
        const inst = extractInstance(c);
        return (
          inst === cleanInstance ||
          inst.includes(cleanInstance) ||
          cleanInstance.includes(inst)
        );
      });

      if (matchingCards.length > 0) {
        matchingCards.sort((a: any, b: any) => {
          const stampsDiff = (Number(b.stamps_count) || 0) - (Number(a.stamps_count) || 0);
          if (stampsDiff !== 0) return stampsDiff;
          return (Number(b.Id) || 0) - (Number(a.Id) || 0);
        });
        const best = matchingCards[0];
        const parsedStamps = Number(best.stamps_count);
        stampsCount = Number.isNaN(parsedStamps) ? 0 : parsedStamps;
        if (best.email) {
          savedEmail = String(best.email).trim();
        }
      }
    }

    // 3. Customer pending coupon (strictly filtered server-side)
    let pendingCoupon: Record<string, any> | null = null;
    if (couponsRes.ok) {
      const matchedCoupon = couponsRes.records.find((cp: any) => {
        const p = String(cp.client_phone || '').replace(/[^0-9]/g, '');
        if (!p) return false;
        const phoneMatch = p === cleanPhone || p.endsWith(cleanPhone) || cleanPhone.endsWith(p);
        if (!phoneMatch) return false;
        const status = String(cp.status || '').toLowerCase().trim();
        const isPending =
          status === 'pending' || status === 'unclaimed' || status === 'non_utilise';
        if (!isPending) return false;
        if (!cleanInstance) return true;
        const inst = extractInstance(cp);
        return (
          inst === cleanInstance ||
          inst.includes(cleanInstance) ||
          cleanInstance.includes(inst)
        );
      });

      if (matchedCoupon) {
        pendingCoupon = {
          Id: matchedCoupon.Id,
          coupon_code: matchedCoupon.coupon_code || matchedCoupon.code || '',
          reward_description:
            matchedCoupon.reward_description || matchedCoupon.reward || '',
          status: matchedCoupon.status,
          expires_at: matchedCoupon.expires_at || null,
        };
      }
    }

    return NextResponse.json(
      {
        success: true,
        restaurant,
        stampsCount,
        savedEmail,
        pendingCoupon,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (err) {
    console.error('[api/card/[phone]] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Erreur lors du chargement de la carte' },
      { status: 500 }
    );
  }
}
