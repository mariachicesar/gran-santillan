'use server';

import { getTranslations } from 'next-intl/server';
import { eq } from 'drizzle-orm';
import { getDb } from '@/lib/db/client';
import { orders } from '@/lib/db/schema';
import { getUnavailable } from '@/lib/availability';
import { getTransport } from '@/lib/email/transport';
import { notify, statusUrl } from '@/lib/email/notify';
import { isRateLimited } from '@/lib/security/rate-limit';
import { clientIpHash, isBot } from '@/lib/security/request';
import { getProductById } from '@/lib/catalog/products';
import { minOrderQty } from '@/lib/pricing';
import { whatsappUrl } from '@/lib/whatsapp';
import { createOrder, getOrderById, OrderError } from './service';
import { fieldErrors, orderFormSchema, type OrderForm } from './validation';

export type SubmitOrderResult =
  | { ok: true; number: string; statusUrl: string; whatsappUrl: string }
  | { ok: false; errors: Record<string, string> };

async function submitOrder(_prev: SubmitOrderResult | null, formData: FormData): Promise<SubmitOrderResult> {
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get('items') ?? '[]'));
  } catch {
    items = [];
  }
  const parsed = orderFormSchema.safeParse({
    idempotencyKey: formData.get('idempotencyKey'),
    locale: formData.get('locale'),
    items,
    customerName: formData.get('customerName') ?? '',
    phone: formData.get('phone') ?? '',
    email: formData.get('email') ?? '',
    city: formData.get('city') ?? '',
    state: formData.get('state') ?? '',
    postalCode: formData.get('postalCode') ?? '',
    isBusiness: formData.get('isBusiness') === 'on',
    businessName: formData.get('businessName') ?? '',
    rfc: formData.get('rfc') ?? '',
    notes: formData.get('notes') ?? '',
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const f = parsed.data;

  if (await isBot()) return { ok: false, errors: { form: 'generic' } };

  try {
    const db = await getDb();
    // A retry of an order we already created: answer with it, even if stock changed since.
    const [existing] = await db
      .select({ number: orders.number, token: orders.token })
      .from(orders)
      .where(eq(orders.idempotencyKey, f.idempotencyKey));
    if (existing) return await success(f, existing.number, existing.token);
    const unavailable = await getUnavailable(db);
    const sellable = (i: { productId: string; qty: number }) => {
      const p = getProductById(i.productId);
      const min = p ? minOrderQty(p) : null;
      return min !== null && i.qty >= min && !unavailable[i.productId];
    };
    if (!f.items.every(sellable)) {
      return { ok: false, errors: { form: 'unavailable' } };
    }
    const ipHash = await clientIpHash();
    const order = await createOrder(db, { ...f, ipHash, isBusiness: f.isBusiness });
    if (order.created) {
      // Checked after the idempotent insert path so a double tap never trips the limit.
      const full = await getOrderById(db, order.id);
      if (full) {
        const n = notify(getTransport());
        await Promise.all([n.orderReceived(full), n.newOrderOwner(full)]);
      }
    }

    return await success(f, order.number, order.token);
  } catch (err) {
    if (err instanceof OrderError && err.code === 'INVALID_PHONE') return { ok: false, errors: { phone: 'phone' } };
    console.error('[submitOrder]', err);
    return { ok: false, errors: { form: 'generic' } };
  }
}

async function success(f: OrderForm, number: string, token: string): Promise<SubmitOrderResult> {
  const t = await getTranslations({ locale: f.locale, namespace: 'order' });
  const lines = f.items
    .map((i) => {
      const p = getProductById(i.productId);
      return p ? `• ${i.qty} × ${p.name[f.locale]} (${p.presentation[f.locale]})` : `• ${i.qty} × ${i.productId}`;
    })
    .join('\n');
  const text = [
    t('waIntro', { number }),
    lines,
    t('waOutro', { name: f.customerName, city: f.city, state: f.state }),
  ].join('\n');

  return {
    ok: true,
    number,
    statusUrl: statusUrl({ locale: f.locale, token }).replace(/^https?:\/\/[^/]+/, ''),
    whatsappUrl: whatsappUrl(text),
  };
}

/** Separate entry so the rate limit runs before any work, but never blocks a retried (idempotent) submit. */
export async function submitOrderAction(prev: SubmitOrderResult | null, formData: FormData): Promise<SubmitOrderResult> {
  try {
    const db = await getDb();
    const key = String(formData.get('idempotencyKey') ?? '');
    const [existing] = key ? await db.select({ id: orders.id }).from(orders).where(eq(orders.idempotencyKey, key)) : [];
    if (!existing && (await isRateLimited(db, await clientIpHash(), 'order'))) {
      return { ok: false, errors: { form: 'rate' } };
    }
  } catch (err) {
    console.error('[submitOrderAction] rate check', err);
  }
  return submitOrder(prev, formData);
}
