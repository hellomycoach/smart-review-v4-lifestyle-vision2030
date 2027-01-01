import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { serverConfig } from '@/lib/config';
import {
  checkStoreOpenStatus,
  fetchNocoRecords,
  sanitizeInstanceName,
} from '@/lib/nocodb';
import {
  getVerifiedKdsSession,
  getVerifiedManagerSession,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

const VALID_STATUSES = ['recue', 'en_cuisine', 'prete', 'servie'] as const;
type OrderStatus = (typeof VALID_STATUSES)[number];

const VALID_PAYMENT_METHODS = new Set([
  'apple_pay',
  'google_pay',
  'card',
  'counter',
  'cash',
]);

interface StoredOrder {
  order_id: string;
  instance_name: string;
  restaurant_name: string;
  table_number: string;
  customer_phone?: string;
  customer_email?: string;
  customer_name?: string;
  items: any[];
  subtotal: number;
  tip?: number;
  total_amount: number;
  currency: string;
  payment_method: string;
  status: OrderStatus;
  timestamp: string;
}

function getOrdersDbFilePath(): string {
  return serverConfig.ordersDbPath || path.join(os.tmpdir(), 'sr_orders_db_v5.json');
}

function getStoredOrders(): StoredOrder[] {
  const filePath = getOrdersDbFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('[api/orders] Failed reading local order cache:', err);
  }
  return [];
}

/**
 * Atomic file write (write to sibling temp file + rename) to prevent corruption
 * under concurrent requests.
 */
function saveStoredOrders(orders: StoredOrder[]): void {
  const filePath = getOrdersDbFilePath();
  const dir = path.dirname(filePath);
  const tmpFile = path.join(
    dir,
    `.sr_orders_${process.pid}_${crypto.randomBytes(4).toString('hex')}.tmp`
  );
  const jsonStr = JSON.stringify(orders.slice(0, 200), null, 2);

  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(tmpFile, jsonStr, 'utf-8');
    fs.renameSync(tmpFile, filePath);
  } catch (err) {
    console.error('[api/orders] Failed saving local order cache:', err);
    try {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    } catch {}
  }
}

async function fetchNocoOrders(instance?: string): Promise<StoredOrder[]> {
  const cleanInstance = sanitizeInstanceName(instance);
  const { ok, records } = await fetchNocoRecords(serverConfig.tables.orders, {
    limit: 200,
    sort: '-Id',
    where: cleanInstance ? `(instance_name,eq,${cleanInstance})` : undefined,
  });

  if (!ok) return [];

  return records.map((r: any) => {
    let parsedItems: any[] = [];
    try {
      parsedItems =
        typeof r.items_json === 'string'
          ? JSON.parse(r.items_json)
          : r.items_json || [];
    } catch {}

    const statusCandidate = String(r.status || 'recue') as OrderStatus;
    const status: OrderStatus = VALID_STATUSES.includes(statusCandidate)
      ? statusCandidate
      : 'recue';

    return {
      order_id: String(r.order_id || `SR-${r.Id}`),
      instance_name: sanitizeInstanceName(r.instance_name) || 'bos_cafe_moq',
      restaurant_name: String(r.restaurant_name || "Bo's Coffee"),
      table_number: String(r.table_number || '01'),
      customer_phone: String(r.customer_phone || ''),
      customer_email: String(r.customer_email || ''),
      customer_name: String(r.customer_name || 'Guest'),
      items: Array.isArray(parsedItems) ? parsedItems : [],
      subtotal: Number(r.total_amount) || 0,
      tip: 0,
      total_amount: Number(r.total_amount) || 0,
      currency: String(r.currency || 'QAR'),
      payment_method: String(r.payment_method || 'apple_pay'),
      status,
      timestamp: r.CreatedAt || new Date().toISOString(),
    };
  });
}

async function verifyStoreIsOpen(
  cleanInstance: string
): Promise<{ allowed: boolean; reason?: string }> {
  const { ok, records } = await fetchNocoRecords(serverConfig.tables.restaurants, {
    where: `(instance_name,eq,${cleanInstance})`,
    limit: 1,
  });

  // Graceful fallback if NocoDB is temporarily unreachable
  if (!ok || records.length === 0) return { allowed: true };

  const r = records[0];
  const status = checkStoreOpenStatus(
    r.is_accepting_orders,
    r.opening_time,
    r.closing_time,
    r.timezone || 'Asia/Qatar'
  );

  if (!status.isOpen) {
    const reason =
      status.reason === 'manual_closed'
        ? "Le restaurant n'accepte pas de commandes actuellement (fermeture manuelle)."
        : `Cuisine fermée. Horaires : ${status.openingTime} - ${status.closingTime} (${status.timezone})`;
    return { allowed: false, reason };
  }

  return { allowed: true };
}

function isAuthorizedForInstance(
  request: NextRequest,
  cleanInstance: string
): boolean {
  if (getVerifiedManagerSession(request)) return true;
  if (cleanInstance && getVerifiedKdsSession(request, cleanInstance)) return true;
  return false;
}

// GET /api/orders?orderId=SR-123456 (public single-order tracker)
// OR  /api/orders?instance=bos_cafe_moq (authenticated KDS / Manager only)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cleanInstance = sanitizeInstanceName(searchParams.get('instance'));
  const rawOrderId = (searchParams.get('orderId') || '').trim();

  // Mode 1: Single-order tracking for the customer's own smartphone
  if (rawOrderId) {
    if (!/^[A-Za-z0-9_-]{3,40}$/.test(rawOrderId)) {
      return NextResponse.json(
        { success: false, error: 'Identifiant de commande invalide' },
        { status: 400 }
      );
    }

    const localOrders = getStoredOrders();
    const localMatch = localOrders.find(
      (o) => o.order_id.toLowerCase() === rawOrderId.toLowerCase()
    );
    if (localMatch) {
      return NextResponse.json(
        { success: true, order: localMatch },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    const nocoOrders = await fetchNocoOrders(cleanInstance || undefined);
    const nocoMatch = nocoOrders.find(
      (o) => o.order_id.toLowerCase() === rawOrderId.toLowerCase()
    );
    if (nocoMatch) {
      return NextResponse.json(
        { success: true, order: nocoMatch },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    return NextResponse.json(
      { success: true, order: { order_id: rawOrderId, status: 'recue' } },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  // Mode 2: KDS / Manager order list — MUST be authenticated
  if (!isAuthorizedForInstance(request, cleanInstance)) {
    return NextResponse.json(
      { success: false, error: 'Authentification KDS ou Manager requise' },
      { status: 401, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  // Listing all restaurants without an instance filter is admin-only
  if (!cleanInstance) {
    const mgr = getVerifiedManagerSession(request);
    if (!mgr || mgr.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Paramètre instance requis' },
        { status: 400 }
      );
    }
  }

  const localOrders = getStoredOrders();
  const nocoOrders = await fetchNocoOrders(cleanInstance || undefined);

  const orderMap = new Map<string, StoredOrder>();
  localOrders.forEach((o) => orderMap.set(o.order_id.toLowerCase(), o));
  nocoOrders.forEach((o) => {
    if (!orderMap.has(o.order_id.toLowerCase())) {
      orderMap.set(o.order_id.toLowerCase(), o);
    }
  });

  const allOrders = Array.from(orderMap.values()).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const filtered = cleanInstance
    ? allOrders.filter(
        (o) =>
          o.instance_name.toLowerCase() === cleanInstance ||
          o.instance_name.toLowerCase().includes(cleanInstance)
      )
    : allOrders;

  return NextResponse.json(
    { success: true, orders: filtered },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}

// POST /api/orders (Customer submits a new table order)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Payload JSON invalide' },
        { status: 400 }
      );
    }

    const cleanInstance =
      sanitizeInstanceName(body.instance_name) || 'bos_cafe_moq';

    // Validate items
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
      return NextResponse.json(
        { success: false, error: 'Le panier doit contenir entre 1 et 100 articles' },
        { status: 400 }
      );
    }

    const subtotal = Number(body.subtotal);
    const tip = Number(body.tip ?? 0);
    const totalAmount = Number(body.total_amount);

    if (
      !Number.isFinite(subtotal) ||
      subtotal < 0 ||
      !Number.isFinite(tip) ||
      tip < 0 ||
      !Number.isFinite(totalAmount) ||
      totalAmount < 0
    ) {
      return NextResponse.json(
        { success: false, error: 'Montants de commande invalides' },
        { status: 400 }
      );
    }

    const paymentMethod = String(body.payment_method || 'counter').toLowerCase();
    if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
      return NextResponse.json(
        { success: false, error: 'Moyen de paiement non supporté' },
        { status: 400 }
      );
    }

    // Server-side business-hours & kill-switch enforcement
    const check = await verifyStoreIsOpen(cleanInstance);
    if (!check.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'STORE_CLOSED',
          message:
            check.reason ||
            'La cuisine est actuellement fermée pour la prise de commandes.',
        },
        { status: 403 }
      );
    }

    const rawOrderId =
      typeof body.order_id === 'string' && /^[A-Za-z0-9_-]{3,40}$/.test(body.order_id)
        ? body.order_id
        : `SR-${crypto.randomInt(100000, 999999)}`;

    const sanitizedItems = body.items.map((item: any) => ({
      id: String(item?.id || '').slice(0, 80),
      name: String(item?.name || 'Item').slice(0, 160),
      quantity: Math.max(1, Math.min(99, Math.floor(Number(item?.quantity) || 1))),
      options: Array.isArray(item?.options)
        ? item.options.slice(0, 20).map((o: unknown) => String(o).slice(0, 120))
        : [],
      special_instructions: String(item?.special_instructions || '').slice(0, 300),
      price: Math.max(0, Number(item?.price) || 0),
    }));

    const newOrder: StoredOrder = {
      order_id: rawOrderId,
      instance_name: cleanInstance,
      restaurant_name: String(body.restaurant_name || 'Restaurant').slice(0, 120),
      table_number: String(body.table_number || '01').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || '01',
      customer_phone: String(body.customer_phone || '').slice(0, 30),
      customer_email: String(body.customer_email || '').slice(0, 120),
      customer_name: String(body.customer_name || 'Guest').slice(0, 80),
      items: sanitizedItems,
      subtotal,
      tip,
      total_amount: totalAmount,
      currency: String(body.currency || 'QAR').slice(0, 8),
      payment_method: paymentMethod,
      status: 'recue',
      timestamp: new Date().toISOString(),
    };

    const orders = getStoredOrders();
    const existingIdx = orders.findIndex((o) => o.order_id === newOrder.order_id);
    if (existingIdx >= 0) {
      orders[existingIdx] = newOrder;
    } else {
      orders.unshift(newOrder);
    }
    saveStoredOrders(orders);

    // Non-blocking relay to n8n (NocoDB persistence + WhatsApp notification)
    fetch(serverConfig.n8n.webhookUrl('createOrder'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder),
      signal: AbortSignal.timeout(8000),
    }).catch((e) => console.error('[api/orders] n8n createOrder relay failed:', e));

    return NextResponse.json({ success: true, order: newOrder });
  } catch (error) {
    console.error('[api/orders] POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la création de la commande' },
      { status: 500 }
    );
  }
}

// PATCH /api/orders (Authenticated KDS / Manager updates order status)
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Payload JSON invalide' },
        { status: 400 }
      );
    }

    const order_id = String(body.order_id || '').trim();
    const status = String(body.status || '').trim() as OrderStatus;
    const cleanInstance = sanitizeInstanceName(body.instance || body.instance_name);

    if (!order_id || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          error: `order_id et status valide (${VALID_STATUSES.join(', ')}) requis`,
        },
        { status: 400 }
      );
    }

    const orders = getStoredOrders();
    const existingOrder = orders.find((o) => o.order_id === order_id);
    const targetInstance = existingOrder?.instance_name || cleanInstance;

    // Require verified KDS cookie for targetInstance OR verified Manager/Admin cookie
    if (!isAuthorizedForInstance(request, targetInstance)) {
      return NextResponse.json(
        { success: false, error: 'Authentification KDS ou Manager requise' },
        { status: 401 }
      );
    }

    if (existingOrder) {
      existingOrder.status = status;
    } else {
      orders.unshift({
        order_id,
        instance_name: targetInstance || 'doha_pilot',
        restaurant_name: String(body.restaurant_name || '').slice(0, 120),
        table_number: String(body.table_number || '').slice(0, 20),
        items: [],
        subtotal: 0,
        total_amount: 0,
        currency: 'QAR',
        payment_method: 'counter',
        status,
        timestamp: new Date().toISOString(),
      });
    }
    saveStoredOrders(orders);

    // Non-blocking relay to n8n to sync status in NocoDB
    fetch(serverConfig.n8n.webhookUrl('updateStatus'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id, status }),
      signal: AbortSignal.timeout(8000),
    }).catch((e) => console.error('[api/orders] n8n updateStatus relay failed:', e));

    return NextResponse.json({ success: true, order_id, status });
  } catch (error) {
    console.error('[api/orders] PATCH error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la mise à jour du statut' },
      { status: 500 }
    );
  }
}
