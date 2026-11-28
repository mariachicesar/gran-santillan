'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getDb } from '@/lib/db/client';
import { availability, type AvailabilityState, type LeadStatus } from '@/lib/db/schema';
import { getTransport } from '@/lib/email/transport';
import { getBankDetails, notify } from '@/lib/email/notify';
import { getProductById } from '@/lib/catalog/products';
import { setLeadStatus } from '@/lib/leads/service';
import { getOrderById, OrderError, quoteOrder, setStatus } from '@/lib/orders/service';
import { requireAdmin } from './auth';
import { ADMIN_COOKIE, SESSION_SECONDS, createSession, verifyLogin } from './session';

export type AdminResult = { ok: true; at: number } | { ok: false; error: string };

export async function login(_prev: AdminResult | null, formData: FormData): Promise<AdminResult> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const db = await getDb();
  const user = await verifyLogin(db, email, password);
  if (!user) return { ok: false, error: 'Correo o contraseña incorrectos' };
  (await cookies()).set(ADMIN_COOKIE, await createSession(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && process.env.E2E !== '1',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  redirect('/admin');
}

export async function logout(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect('/admin/login');
}

const pesos = (v: FormDataEntryValue | null) => Math.round(Number(String(v ?? '').replace(/[$,\s]/g, '')) * 100);

const ERRORS: Record<string, string> = {
  EMPTY_QUOTE: 'Agrega al menos un producto con cantidad',
  INVALID_TOTAL: 'El total debe ser mayor a cero',
  INVALID_TRANSITION: 'Ese cambio de estado no es posible ahora',
  TRACKING_REQUIRED: 'Escribe la paquetería y la guía',
  NOT_FOUND: 'Pedido no encontrado',
};
const fail = (err: unknown): AdminResult => {
  if (err instanceof OrderError) return { ok: false, error: ERRORS[err.code] ?? err.code };
  console.error('[admin]', err);
  return { ok: false, error: 'Algo salió mal. Intenta de nuevo.' };
};

const lineSchema = z.array(
  z.object({ productId: z.string().refine((id) => !!getProductById(id)), qty: z.number().int().min(0).max(9999), unitPrice: z.number().int().min(0) }),
);

export async function adminQuote(orderId: string, _prev: AdminResult | null, formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  try {
    const items = lineSchema.parse(JSON.parse(String(formData.get('items') ?? '[]')));
    const shippingCentavos = pesos(formData.get('shipping'));
    if (!Number.isFinite(shippingCentavos) || shippingCentavos < 0) return { ok: false, error: 'Revisa el costo de envío' };
    const totalCentavos = items.reduce((s, i) => s + i.qty * i.unitPrice, 0) + shippingCentavos;
    const db = await getDb();
    await quoteOrder(db, orderId, { items, shippingCentavos, totalCentavos, actor: admin.email });
    const order = await getOrderById(db, orderId);
    if (order) await notify(getTransport()).quoteReady(order, getBankDetails());
    revalidatePath(`/admin/pedidos/${orderId}`);
    return { ok: true, at: Date.now() };
  } catch (err) {
    if (err instanceof z.ZodError || err instanceof SyntaxError) return { ok: false, error: 'Revisa cantidades y precios' };
    return fail(err);
  }
}

const statusSchema = z.enum(['pagado', 'enviado', 'entregado', 'cancelado']);

export async function adminSetStatus(orderId: string, _prev: AdminResult | null, formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const to = statusSchema.safeParse(formData.get('to'));
  if (!to.success) return { ok: false, error: 'Estado inválido' };
  try {
    const db = await getDb();
    await setStatus(db, orderId, to.data, {
      actor: admin.email,
      carrier: String(formData.get('carrier') ?? ''),
      trackingNumber: String(formData.get('trackingNumber') ?? ''),
    });
    const order = await getOrderById(db, orderId);
    if (order) {
      const n = notify(getTransport());
      if (to.data === 'pagado') await n.orderPaid(order);
      if (to.data === 'enviado') await n.orderShipped(order);
    }
    revalidatePath(`/admin/pedidos/${orderId}`);
    return { ok: true, at: Date.now() };
  } catch (err) {
    return fail(err);
  }
}

export async function adminSetAvailability(productId: string, state: AvailabilityState): Promise<AdminResult> {
  await requireAdmin();
  if (!getProductById(productId) || !['disponible', 'agotado', 'temporada'].includes(state)) {
    return { ok: false, error: 'Producto o estado inválido' };
  }
  const db = await getDb();
  await db
    .insert(availability)
    .values({ productId, state })
    .onConflictDoUpdate({ target: availability.productId, set: { state, updatedAt: new Date() } });
  return { ok: true, at: Date.now() };
}

export async function adminSetLeadStatus(id: string, status: LeadStatus): Promise<AdminResult> {
  await requireAdmin();
  if (!['nuevo', 'contactado', 'en_negociacion', 'cerrado', 'descartado'].includes(status)) {
    return { ok: false, error: 'Estado inválido' };
  }
  await setLeadStatus(await getDb(), id, status);
  return { ok: true, at: Date.now() };
}
