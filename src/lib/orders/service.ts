import { randomBytes } from 'node:crypto';
import { eq, asc } from 'drizzle-orm';
import type { DB } from '@/lib/db/client';
import { nextOrderNumber } from '@/lib/db/client';
import { orderEvents, orderItems, orders, type OrderStatus } from '@/lib/db/schema';
import { estimateOrder } from '@/lib/pricing';
import { normalizeMxPhone } from '@/lib/whatsapp';
import { canTransition } from './status';

export type OrderErrorCode =
  | 'INVALID_TRANSITION'
  | 'EMPTY_QUOTE'
  | 'EMPTY_ORDER'
  | 'INVALID_TOTAL'
  | 'TRACKING_REQUIRED'
  | 'NOT_FOUND'
  | 'INVALID_PHONE';

export class OrderError extends Error {
  constructor(public readonly code: OrderErrorCode) {
    super(code);
    this.name = 'OrderError';
  }
}

export type NewOrderInput = {
  idempotencyKey: string;
  locale: 'es' | 'en';
  items: { productId: string; qty: number }[];
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  state: string;
  postalCode: string;
  isBusiness: boolean;
  businessName?: string;
  rfc?: string;
  notes?: string;
  ipHash: string;
};

export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type OrderWithItems = Order & { items: OrderItem[] };

const newToken = () => randomBytes(24).toString('base64url');

export async function createOrder(
  db: DB,
  input: NewOrderInput,
): Promise<{ id: string; number: string; token: string; created: boolean }> {
  const phone = normalizeMxPhone(input.phone);
  if (!phone) throw new OrderError('INVALID_PHONE');
  if (!input.items.length) throw new OrderError('EMPTY_ORDER');
  const estimate = estimateOrder(input.items);
  const number = await nextOrderNumber(db);

  const inserted = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(orders)
      .values({
        number,
        token: newToken(),
        idempotencyKey: input.idempotencyKey,
        locale: input.locale,
        customerName: input.customerName.trim(),
        phone,
        email: input.email?.trim() || null,
        city: input.city.trim(),
        state: input.state.trim(),
        postalCode: input.postalCode.trim(),
        isBusiness: input.isBusiness,
        businessName: input.businessName?.trim() || null,
        rfc: input.rfc?.trim().toUpperCase() || null,
        notes: input.notes?.trim() || null,
        estimateSubtotal: estimate.subtotal,
        ipHash: input.ipHash,
      })
      .onConflictDoNothing({ target: orders.idempotencyKey })
      .returning({ id: orders.id, number: orders.number, token: orders.token });
    if (!row) return null;
    await tx.insert(orderItems).values(estimate.lines.map((l) => ({ ...l, orderId: row.id })));
    await tx.insert(orderEvents).values({ orderId: row.id, type: 'created', toStatus: 'nuevo', actor: 'customer' });
    return row;
  });

  if (inserted) return { ...inserted, created: true };
  const [existing] = await db
    .select({ id: orders.id, number: orders.number, token: orders.token })
    .from(orders)
    .where(eq(orders.idempotencyKey, input.idempotencyKey));
  return { ...existing, created: false };
}

async function load(db: DB, where: ReturnType<typeof eq>): Promise<OrderWithItems | null> {
  const [o] = await db.select().from(orders).where(where);
  if (!o) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id)).orderBy(asc(orderItems.productId));
  return { ...o, items };
}

export const getOrderById = (db: DB, id: string) =>
  /^[0-9a-f-]{36}$/i.test(id) ? load(db, eq(orders.id, id)) : Promise.resolve(null);
export const getOrderByToken = (db: DB, token: string) =>
  /^[A-Za-z0-9_-]{32}$/.test(token) ? load(db, eq(orders.token, token)) : Promise.resolve(null);

async function requireOrder(db: DB, id: string) {
  const o = await getOrderById(db, id);
  if (!o) throw new OrderError('NOT_FOUND');
  return o;
}

export async function quoteOrder(
  db: DB,
  orderId: string,
  q: {
    items: { productId: string; qty: number; unitPrice: number }[];
    shippingCentavos: number;
    totalCentavos: number;
    actor: string;
  },
): Promise<void> {
  const o = await requireOrder(db, orderId);
  if (!canTransition(o.status, 'cotizado')) throw new OrderError('INVALID_TRANSITION');
  const items = q.items.filter((i) => i.qty > 0);
  if (!items.length) throw new OrderError('EMPTY_QUOTE');
  if (!(q.totalCentavos > 0) || q.shippingCentavos < 0) throw new OrderError('INVALID_TOTAL');

  await db.transaction(async (tx) => {
    await tx.delete(orderItems).where(eq(orderItems.orderId, o.id));
    await tx.insert(orderItems).values(
      items.map((i) => ({
        orderId: o.id,
        productId: i.productId,
        qty: i.qty,
        tier: 'manual' as const,
        unitPrice: i.unitPrice,
        lineTotal: i.unitPrice * i.qty,
      })),
    );
    await tx
      .update(orders)
      .set({
        status: 'cotizado',
        shippingCentavos: q.shippingCentavos,
        totalCentavos: q.totalCentavos,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, o.id));
    await tx.insert(orderEvents).values([
      {
        orderId: o.id,
        type: 'items_edited',
        actor: q.actor,
        data: { before: o.items.map(({ productId, qty, unitPrice }) => ({ productId, qty, unitPrice })), after: items },
      },
      {
        orderId: o.id,
        type: 'quoted',
        fromStatus: o.status,
        toStatus: 'cotizado',
        actor: q.actor,
        data: { shippingCentavos: q.shippingCentavos, totalCentavos: q.totalCentavos },
      },
    ]);
  });
}

export async function attachReceipt(db: DB, token: string, blobPath: string): Promise<void> {
  const o = await getOrderByToken(db, token);
  if (!o) throw new OrderError('NOT_FOUND');
  if (o.status !== 'cotizado') throw new OrderError('INVALID_TRANSITION');
  await db.transaction(async (tx) => {
    await tx
      .update(orders)
      .set({ status: 'comprobante_recibido', receiptBlobPath: blobPath, updatedAt: new Date() })
      .where(eq(orders.id, o.id));
    await tx.insert(orderEvents).values({
      orderId: o.id,
      type: 'receipt_uploaded',
      fromStatus: o.status,
      toStatus: 'comprobante_recibido',
      actor: 'customer',
      data: { blobPath },
    });
  });
}

export async function setStatus(
  db: DB,
  orderId: string,
  to: OrderStatus,
  opts: { actor: string; carrier?: string; trackingNumber?: string },
): Promise<void> {
  const o = await requireOrder(db, orderId);
  if (to === 'cotizado' || !canTransition(o.status, to)) throw new OrderError('INVALID_TRANSITION');
  const carrier = opts.carrier?.trim();
  const trackingNumber = opts.trackingNumber?.trim();
  if (to === 'enviado' && (!carrier || !trackingNumber)) throw new OrderError('TRACKING_REQUIRED');

  await db.transaction(async (tx) => {
    await tx
      .update(orders)
      .set({ status: to, updatedAt: new Date(), ...(to === 'enviado' ? { carrier, trackingNumber } : {}) })
      .where(eq(orders.id, o.id));
    await tx.insert(orderEvents).values({
      orderId: o.id,
      type: 'status_changed',
      fromStatus: o.status,
      toStatus: to,
      actor: opts.actor,
      data: to === 'enviado' ? { carrier, trackingNumber } : null,
    });
  });
}
