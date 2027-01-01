import { NextRequest, NextResponse } from 'next/server';
import { serverConfig } from '@/lib/config';
import {
  fetchNocoRecords,
  getFranchiseKey,
  sanitizeRestaurantForClient,
} from '@/lib/nocodb';
import { getVerifiedManagerSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function belongsToFranchise(record: Record<string, any>, franchiseKey: string): boolean {
  if (!franchiseKey) return false;
  const candidate =
    record.instance_name ||
    record.restaurant_instance ||
    record.restaurant ||
    record.Restaurants?.instance_name ||
    '';
  return getFranchiseKey(candidate) === franchiseKey;
}

export async function GET(request: NextRequest) {
  // Require verified HMAC-signed Manager/Admin session cookie
  const session = getVerifiedManagerSession(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: 'Authentification requise' },
      { status: 401, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  try {
    const [reviewsRes, loyaltyRes, couponsRes, leadsRes, restaurantsRes] =
      await Promise.all([
        fetchNocoRecords(serverConfig.tables.reviews, { sort: '-Id', limit: 1000 }),
        fetchNocoRecords(serverConfig.tables.loyalty, { sort: '-Id', limit: 500 }),
        fetchNocoRecords(serverConfig.tables.coupons, { sort: '-Id', limit: 500 }),
        fetchNocoRecords(serverConfig.tables.leads, { sort: '-Id', limit: 1000 }),
        fetchNocoRecords(serverConfig.tables.restaurants, { sort: '-Id', limit: 100 }),
      ]);

    // Always strip sensitive server-only fields (kitchen_pin, passwords, etc.)
    const safeRestaurants = restaurantsRes.records.map(sanitizeRestaurantForClient);

    const isAdmin = session.role === 'admin';
    const franchiseKey = getFranchiseKey(session.instance_name);

    const reviews = isAdmin
      ? reviewsRes.records
      : reviewsRes.records.filter((r) => belongsToFranchise(r, franchiseKey));
    const loyalty = isAdmin
      ? loyaltyRes.records
      : loyaltyRes.records.filter((r) => belongsToFranchise(r, franchiseKey));
    const coupons = isAdmin
      ? couponsRes.records
      : couponsRes.records.filter((r) => belongsToFranchise(r, franchiseKey));
    const leads = isAdmin
      ? leadsRes.records
      : leadsRes.records.filter((r) => belongsToFranchise(r, franchiseKey));
    const restaurants = isAdmin
      ? safeRestaurants
      : safeRestaurants.filter((r) => belongsToFranchise(r, franchiseKey));

    return NextResponse.json(
      {
        success: true,
        reviews,
        loyalty,
        coupons,
        leads,
        restaurants,
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error) {
    console.error('[api/dashboard/data] Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Erreur interne lors de la récupération des données',
      },
      { status: 500 }
    );
  }
}
