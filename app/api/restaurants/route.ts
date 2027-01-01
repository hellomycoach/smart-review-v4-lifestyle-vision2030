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

/**
 * Public sanitized restaurant metadata endpoint (replaces direct client calls
 * to n8n /webhook/get-restaurants and strips kitchen_pin / secrets).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawInstance = searchParams.get('instance') || '';
  const cleanInstance = sanitizeInstanceName(rawInstance);

  try {
    // Fast exact match when instance is provided
    if (cleanInstance) {
      const exactRes = await fetchNocoRecords(serverConfig.tables.restaurants, {
        where: `(instance_name,eq,${cleanInstance})`,
        limit: 1,
      });

      if (exactRes.ok && exactRes.records.length > 0) {
        const safe = sanitizeRestaurantForClient(exactRes.records[0]);
        return NextResponse.json(
          { success: true, restaurant: safe },
          { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
      }

      // Fuzzy fallback across restaurants table if instance slug differs slightly
      const allRes = await fetchNocoRecords(serverConfig.tables.restaurants, {
        limit: 100,
      });
      if (allRes.ok) {
        const targetKey = normalizeKey(rawInstance);
        const matched = allRes.records.find((r: any) => {
          const dbKey = normalizeKey(r.instance_name || r.restaurant_name);
          return (
            dbKey === targetKey ||
            (targetKey.length >= 3 &&
              (dbKey.includes(targetKey) || targetKey.includes(dbKey)))
          );
        });
        if (matched) {
          return NextResponse.json(
            { success: true, restaurant: sanitizeRestaurantForClient(matched) },
            { headers: { 'Cache-Control': 'no-store, max-age=0' } }
          );
        }
      }

      return NextResponse.json(
        { success: true, restaurant: null },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Paramètre instance requis' },
      { status: 400 }
    );
  } catch (err) {
    console.error('[api/restaurants] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Erreur lors du chargement du restaurant' },
      { status: 500 }
    );
  }
}
