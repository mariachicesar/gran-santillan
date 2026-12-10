import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/admin/auth';
import { getDb } from '@/lib/db/client';
import { orderEvents } from '@/lib/db/schema';
import { getOrderById } from '@/lib/orders/service';
import { getBankDetails, statusUrl } from '@/lib/email/notify';
import { getProductById, getProducts } from '@/lib/catalog/products';
import { formatMXN } from '@/lib/money';
import { minOrderQty, priceLine } from '@/lib/pricing';
import { getDistributorPrices } from '@/lib/catalog/distributor-prices';
import type { Product } from '@/lib/catalog/types';
import { whatsappUrl } from '@/lib/whatsapp';
import { STATUS_LABEL } from '../../labels';
import { QuoteEditor } from './QuoteEditor';
import { StatusActions } from './StatusActions';

export default function AdminOrderPage({ params }: PageProps<'/admin/pedidos/[id]'>) {
  return (
    <Suspense fallback={<p className="text-crema/60">Cargando…</p>}>
      <OrderDetail params={params} />
    </Suspense>
  );
}

function quoteMessage(o: NonNullable<Awaited<ReturnType<typeof getOrderById>>>) {
  const bank = getBankDetails();
  const es = o.locale === 'es';
  const lines = o.items.map((i) => {
    const p = getProductById(i.productId);
    const name = p ? `${p.name[o.locale]} (${p.presentation[o.locale]})` : i.productId;
    return `• ${i.qty} × ${name}: ${formatMXN(i.lineTotal, o.locale)}`;
  });
  return [
    es ? `Hola ${o.customerName}, aquí está la cotización de tu pedido ${o.number}:` : `Hi ${o.customerName}, here is the quote for your order ${o.number}:`,
    ...lines,
    `${es ? 'Envío' : 'Shipping'}: ${formatMXN(o.shippingCentavos ?? 0, o.locale)}`,
    `${es ? 'Total' : 'Total'}: ${formatMXN(o.totalCentavos ?? 0, o.locale)}`,
    '',
    es ? 'Transferencia SPEI a:' : 'SPEI bank transfer to:',
    `${es ? 'Banco' : 'Bank'}: ${bank.bankName}`,
    `CLABE: ${bank.clabe}`,
    `${es ? 'Beneficiario' : 'Beneficiary'}: ${bank.beneficiary}`,
    `${es ? 'Referencia' : 'Reference'}: ${o.number}`,
    '',
    es ? `Sube tu comprobante aquí: ${statusUrl(o)}` : `Upload your receipt here: ${statusUrl(o)}`,
  ].join('\n');
}

async function OrderDetail({ params }: { params: PageProps<'/admin/pedidos/[id]'>['params'] }) {
  await requireAdmin();
  const { id } = await params;
  const db = await getDb();
  const o = await getOrderById(db, id);
  if (!o) notFound();
  const events = await db.select().from(orderEvents).where(eq(orderEvents.orderId, o.id)).orderBy(asc(orderEvents.createdAt));
  const fmtDate = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Mexico_City' });
  const canQuote = o.status === 'nuevo' || o.status === 'cotizado' || o.status === 'comprobante_recibido';
  // Products on the order that are now hidden still need a label in the editor.
  const onOrder = o.items.map((i) => getProductById(i.productId)).filter((p) => p?.hidden) as Product[];
  const catalog = [...getProducts(), ...new Set(onOrder)].map((p) => {
    const min = minOrderQty(p);
    // Default unit price for a line the admin adds: whatever the public site would charge at its minimum.
    return { id: p.id, label: `${p.name.es} · ${p.presentation.es}`, price: min !== null ? priceLine(p, min).unitPrice : 0 };
  });

  return (
    <main className="flex flex-col gap-6">
      <Link href="/admin" className="text-sm text-oro">
        ← Pedidos
      </Link>
      <header>
        <h1 className="font-display text-4xl">{o.number}</h1>
        <p data-testid="order-status" className="mt-1 inline-block rounded bg-oro px-2 py-0.5 text-sm font-semibold text-noche">
          {STATUS_LABEL[o.status]}
        </p>
      </header>

      <section className="rounded-lg border border-oro/25 p-4 text-sm">
        <p className="text-lg">{o.customerName}</p>
        <p>
          {o.city}, {o.state} · CP {o.postalCode}
        </p>
        <p>WhatsApp: +{o.phone}</p>
        {o.email ? <p>Correo: {o.email}</p> : null}
        {o.isBusiness ? (
          <p>
            Negocio: {o.businessName ?? '—'} {o.rfc ? `· RFC ${o.rfc}` : ''}
          </p>
        ) : null}
        {o.notes ? <p className="mt-2 italic text-crema/80">“{o.notes}”</p> : null}
        <a
          href={whatsappUrl(`Hola ${o.customerName}, te escribimos de El Gran Santillán sobre tu pedido ${o.number}.`, o.phone)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block rounded bg-[#25d366] px-4 py-2 font-semibold text-white"
        >
          WhatsApp al cliente
        </a>
      </section>

      {canQuote ? (
        <section className="rounded-lg border border-oro/40 p-4">
          <h2 className="font-display text-2xl">Cotización</h2>
          <QuoteEditor
            orderId={o.id}
            catalog={catalog}
            distributorPrices={getDistributorPrices()}
            initialItems={o.items.map((i) => ({ productId: i.productId, qty: i.qty, unitPrice: i.unitPrice }))}
            initialShipping={o.shippingCentavos ?? 0}
            submitLabel={o.status === 'nuevo' ? 'Enviar cotización' : 'Actualizar cotización'}
          />
        </section>
      ) : (
        <section className="rounded-lg border border-oro/25 p-4 text-sm">
          {o.items.map((i) => (
            <p key={i.id}>
              {i.qty} × {getProductById(i.productId)?.name.es ?? i.productId} — {formatMXN(i.lineTotal, 'es')}
            </p>
          ))}
          <p className="mt-2">Envío: {formatMXN(o.shippingCentavos ?? 0, 'es')}</p>
          <p className="font-display text-2xl">Total: {formatMXN(o.totalCentavos ?? 0, 'es')}</p>
        </section>
      )}

      {o.status === 'cotizado' || o.status === 'comprobante_recibido' ? (
        <a
          href={whatsappUrl(quoteMessage(o), o.phone)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded bg-[#25d366] px-4 py-3 text-center font-semibold text-white"
        >
          Mandar por WhatsApp
        </a>
      ) : null}

      {o.receiptBlobPath ? (
        <a href={`/api/receipts/${o.id}`} target="_blank" rel="noopener noreferrer" className="rounded border border-oro px-4 py-3 text-center text-oro">
          Ver comprobante
        </a>
      ) : null}

      <StatusActions orderId={o.id} status={o.status} carrier={o.carrier} trackingNumber={o.trackingNumber} />

      <section className="text-xs text-crema/60">
        <h2 className="mb-2 text-sm font-semibold text-crema/80">Historial</h2>
        <ul className="flex flex-col gap-1">
          {events.map((e) => (
            <li key={e.id}>
              {fmtDate.format(e.createdAt)} · {e.type}
              {e.toStatus ? ` → ${STATUS_LABEL[e.toStatus]}` : ''} · {e.actor}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
