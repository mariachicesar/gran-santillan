import { eq } from 'drizzle-orm';
import { createTestDb } from '@/lib/db/test-db';
import type { DB } from '@/lib/db/client';
import { orderEvents, orders, type OrderStatus } from '@/lib/db/schema';
import { canTransition } from '@/lib/orders/status';
import {
  OrderError,
  attachReceipt,
  createOrder,
  getOrderById,
  getOrderByToken,
  quoteOrder,
  setStatus,
  type NewOrderInput,
} from '@/lib/orders/service';
import { priceLine } from '@/lib/pricing';
import { getProductById } from '@/lib/catalog/products';

let db: DB;
beforeEach(async () => {
  db = await createTestDb();
});

const input = (over: Partial<NewOrderInput> = {}): NewOrderInput => ({
  idempotencyKey: crypto.randomUUID(),
  locale: 'es',
  items: [
    { productId: 'blanco-5l', qty: 6 },
    { productId: 'crema-coco-1l', qty: 2 },
  ],
  customerName: 'Ana López',
  phone: '374 102 3424',
  email: 'ana@example.com',
  city: 'Guadalajara',
  state: 'Jalisco',
  postalCode: '44100',
  isBusiness: false,
  ipHash: 'iphash',
  ...over,
});

const eventCount = async (orderId: string) =>
  (await db.select().from(orderEvents).where(eq(orderEvents.orderId, orderId))).length;

async function quoted() {
  const o = await createOrder(db, input());
  await quoteOrder(db, o.id, {
    items: [{ productId: 'blanco-5l', qty: 6, unitPrice: 78000 }],
    shippingCentavos: 25000,
    totalCentavos: 6 * 78000 + 25000,
    actor: 'owner@example.com',
  });
  return o;
}

test('createOrder saves a priced order in status nuevo', async () => {
  const o = await createOrder(db, input());
  expect(o).toMatchObject({ number: 'GS-1001', created: true });
  expect(o.token).toMatch(/^[A-Za-z0-9_-]{32}$/);
  const full = await getOrderById(db, o.id);
  expect(full!.status).toBe('nuevo');
  expect(full!.phone).toBe('523741023424');
  const blanco = getProductById('blanco-5l')!;
  expect(full!.items.find((i) => i.productId === 'blanco-5l')).toMatchObject(priceLine(blanco, 6));
  expect(full!.estimateSubtotal).toBe(
    priceLine(blanco, 6).lineTotal + priceLine(getProductById('crema-coco-1l')!, 2).lineTotal,
  );
  expect(await eventCount(o.id)).toBe(1);
});

test('same idempotency key returns the existing order (double tap)', async () => {
  const i = input();
  const [a, b] = await Promise.all([createOrder(db, i), createOrder(db, i)]);
  const all = await db.select().from(orders);
  expect(all).toHaveLength(1);
  expect(a.number).toBe(b.number);
  expect([a.created, b.created].sort()).toEqual([false, true]);
});

test('invalid phone is rejected', async () => {
  await expect(createOrder(db, input({ phone: '12345' }))).rejects.toMatchObject({ code: 'INVALID_PHONE' });
});

test('empty cart is rejected', async () => {
  await expect(createOrder(db, input({ items: [] }))).rejects.toMatchObject({ code: 'EMPTY_ORDER' });
});

test('quote with no items, zero total or bad transition is rejected and logs nothing', async () => {
  const o = await createOrder(db, input());
  const before = await eventCount(o.id);
  const q = { shippingCentavos: 0, actor: 'owner' };
  await expect(quoteOrder(db, o.id, { ...q, items: [], totalCentavos: 1000 })).rejects.toMatchObject({
    code: 'EMPTY_QUOTE',
  });
  await expect(
    quoteOrder(db, o.id, { ...q, items: [{ productId: 'blanco-5l', qty: 1, unitPrice: 1 }], totalCentavos: 0 }),
  ).rejects.toMatchObject({ code: 'INVALID_TOTAL' });
  await expect(setStatus(db, o.id, 'enviado', { actor: 'owner' })).rejects.toMatchObject({
    code: 'INVALID_TRANSITION',
  });
  expect(await eventCount(o.id)).toBe(before);
  expect((await getOrderById(db, o.id))!.status).toBe('nuevo');
});

test('quote can change quantities and remove items', async () => {
  const o = await quoted();
  const full = await getOrderById(db, o.id);
  expect(full!.status).toBe('cotizado');
  expect(full!.items).toHaveLength(1);
  expect(full!.items[0]).toMatchObject({ productId: 'blanco-5l', qty: 6, unitPrice: 78000, lineTotal: 468000 });
  expect(full!.totalCentavos).toBe(493000);
  const types = (await db.select().from(orderEvents).where(eq(orderEvents.orderId, o.id))).map((e) => e.type);
  expect(types).toEqual(expect.arrayContaining(['created', 'items_edited', 'quoted']));
});

test('receipt only after quote', async () => {
  const fresh = await createOrder(db, input());
  await expect(attachReceipt(db, fresh.token, 'receipts/x.png')).rejects.toMatchObject({
    code: 'INVALID_TRANSITION',
  });
  const o = await quoted();
  await attachReceipt(db, o.token, 'receipts/x.png');
  const full = await getOrderByToken(db, o.token);
  expect(full!.status).toBe('comprobante_recibido');
  expect(full!.receiptBlobPath).toBe('receipts/x.png');
});

test('shipping requires carrier and tracking number', async () => {
  const o = await quoted();
  await setStatus(db, o.id, 'pagado', { actor: 'owner' });
  await expect(setStatus(db, o.id, 'enviado', { actor: 'owner' })).rejects.toMatchObject({
    code: 'TRACKING_REQUIRED',
  });
  await setStatus(db, o.id, 'enviado', { actor: 'owner', carrier: 'Estafeta', trackingNumber: '123' });
  expect((await getOrderById(db, o.id))!).toMatchObject({ status: 'enviado', carrier: 'Estafeta', trackingNumber: '123' });
});

test('unknown token or id returns null', async () => {
  expect(await getOrderByToken(db, 'nope')).toBeNull();
  expect(await getOrderById(db, crypto.randomUUID())).toBeNull();
});

test('OrderError is an Error with a code', () => {
  const e = new OrderError('NOT_FOUND');
  expect(e).toBeInstanceOf(Error);
  expect(e.code).toBe('NOT_FOUND');
});

const S: OrderStatus[] = ['nuevo', 'cotizado', 'comprobante_recibido', 'pagado', 'enviado', 'entregado', 'cancelado'];
const ALLOWED = new Set([
  'nuevo>cotizado',
  'cotizado>cotizado',
  'cotizado>comprobante_recibido',
  'cotizado>pagado',
  'comprobante_recibido>pagado',
  'comprobante_recibido>cotizado',
  'pagado>enviado',
  'enviado>entregado',
  'nuevo>cancelado',
  'cotizado>cancelado',
  'comprobante_recibido>cancelado',
  'pagado>cancelado',
  'enviado>cancelado',
]);
test.each(S.flatMap((f) => S.map((t) => [f, t] as const)))('canTransition %s → %s', (f, t) => {
  expect(canTransition(f, t)).toBe(ALLOWED.has(`${f}>${t}`));
});
