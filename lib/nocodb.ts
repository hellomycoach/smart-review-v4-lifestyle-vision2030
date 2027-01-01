import { serverConfig } from './config';

const DEFAULT_FETCH_TIMEOUT_MS = 8000;

export interface StoreStatus {
  isOpen: boolean;
  reason: string;
  message: string;
  openingTime: string;
  closingTime: string;
  timezone: string;
}

/**
 * Strictly sanitize restaurant instance identifiers to prevent filter injection
 * in NocoDB `where=(instance_name,eq,...)` queries and cookie names.
 */
export function sanitizeInstanceName(raw: string | null | undefined): string {
  if (!raw) return '';
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 64);
}

/**
 * Extract franchise key for multi-tenant isolation (matches admin dashboard logic).
 */
export function getFranchiseKey(instanceName: unknown): string {
  const clean =
    typeof instanceName === 'object' && instanceName !== null
      ? String(
          (instanceName as Record<string, unknown>).instance_name ||
            (instanceName as Record<string, unknown>).restaurant_name ||
            ''
        )
      : String(instanceName || '');
  const normalized = clean.trim().toLowerCase();
  if (!normalized) return '';
  if (normalized.includes('bos') || normalized.includes('bo_s')) return 'bos_coffee';
  const parts = normalized.split('_').filter(Boolean);
  return parts.length >= 2 ? `${parts[0]}_${parts[1]}` : parts[0] || normalized;
}

/**
 * Remove sensitive server-only columns (e.g. kitchen_pin, passwords) before
 * returning restaurant records to browser clients.
 */
export function sanitizeRestaurantForClient<T extends Record<string, any>>(
  record: T
): Omit<T, 'kitchen_pin' | 'password' | 'manager_password' | 'api_secret'> {
  if (!record || typeof record !== 'object') return record;
  const {
    kitchen_pin: _kp,
    password: _pw,
    manager_password: _mpw,
    api_secret: _sec,
    ...safe
  } = record;
  return safe;
}

/**
 * Fetch records from a NocoDB table with timeout and consistent error handling.
 */
export async function fetchNocoRecords<T = Record<string, any>>(
  tableId: string,
  queryParams: Record<string, string | number | undefined> = {},
  timeoutMs: number = DEFAULT_FETCH_TIMEOUT_MS
): Promise<{ ok: boolean; records: T[]; status?: number }> {
  try {
    const baseUrl = serverConfig.nocodbBaseUrl;
    const token = serverConfig.nocodbToken;

    const url = new URL(`${baseUrl}/api/v2/tables/${tableId}/records`);
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }

    const res = await fetch(url.toString(), {
      headers: {
        'xc-token': token,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      console.error(`[nocodb] Table ${tableId} returned HTTP ${res.status}`);
      return { ok: false, records: [], status: res.status };
    }

    const data = await res.json();
    const records: T[] = Array.isArray(data) ? data : data?.list || [];
    return { ok: true, records, status: res.status };
  } catch (err) {
    console.error(`[nocodb] Fetch failed for table ${tableId}:`, err);
    return { ok: false, records: [] };
  }
}

/**
 * Shared business-hours & manual kill-switch evaluator for both /api/menu and /api/orders.
 */
export function checkStoreOpenStatus(
  isAcceptingOrders: unknown,
  openTimeStr?: string,
  closeTimeStr?: string,
  timeZone: string = 'Asia/Qatar'
): StoreStatus {
  const safeOpen = openTimeStr || '08:00';
  const safeClose = closeTimeStr || '23:30';
  const safeTz = timeZone || 'Asia/Qatar';

  // 1. Manual kill-switch takes top priority
  if (isAcceptingOrders === false || isAcceptingOrders === 0 || isAcceptingOrders === '0') {
    return {
      isOpen: false,
      reason: 'manual_closed',
      message: 'Service momentanément interrompu',
      openingTime: safeOpen,
      closingTime: safeClose,
      timezone: safeTz,
    };
  }

  // 2. Scheduled operating hours in restaurant's local timezone
  if (openTimeStr && closeTimeStr) {
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: safeTz,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const localTimeStr = formatter.format(new Date());
      const [rawH, currM] = localTimeStr.split(':').map(Number);
      const currH = rawH === 24 ? 0 : rawH;
      const currentMinutes = currH * 60 + currM;

      const [openH, openM] = safeOpen.split(':').map(Number);
      const openMinutes = openH * 60 + openM;

      const [closeH, closeM] = safeClose.split(':').map(Number);
      const closeMinutes = closeH * 60 + closeM;

      if (
        !Number.isNaN(currentMinutes) &&
        !Number.isNaN(openMinutes) &&
        !Number.isNaN(closeMinutes)
      ) {
        const isClosed =
          openMinutes <= closeMinutes
            ? currentMinutes < openMinutes || currentMinutes >= closeMinutes
            : currentMinutes < openMinutes && currentMinutes >= closeMinutes;

        if (isClosed) {
          return {
            isOpen: false,
            reason: 'outside_hours',
            message: `Cuisine fermée • Ouvre à ${safeOpen}`,
            openingTime: safeOpen,
            closingTime: safeClose,
            timezone: safeTz,
          };
        }
      }
    } catch (e) {
      console.error('[store-hours] Timezone/schedule evaluation error:', e);
    }
  }

  return {
    isOpen: true,
    reason: 'open',
    message: 'Service ouvert',
    openingTime: safeOpen,
    closingTime: safeClose,
    timezone: safeTz,
  };
}
