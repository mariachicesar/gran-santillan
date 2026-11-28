import { Suspense } from 'react';
import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/admin/auth';
import { getDb } from '@/lib/db/client';
import { orders, type OrderStatus } from '@/lib/db/schema';
import { formatMXN } from '@/lib/money';
import { STATUS_LABEL } from './labels';

const TABS: { key: OrderStatus | 'todos'; label: string }[] = [
  { key: 'nuevo', label: 'Nuevos' },
  { key: 'cotizado', label: 'Cotizados' },
  { key: 'comprobante_recibido', label: 'Comprobante' },
  { key: 'pagado', label: 'Pagados' },
  { key: 'enviado', label: 'Enviados' },
  { key: 'todos', label: 'Todos' },
];

export default function AdminOrdersPage({ searchParams }: PageProps<'/admin'>) {
  return (
    <main>
      <h1 className="font-display text-4xl">Pedidos</h1>
      <Suspense fallback={<p className="mt-6 text-crema/60">Cargando…</p>}>
        <OrdersList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function OrdersList({ searchParams }: { searchParams: PageProps<'/admin'>['searchParams'] }) {
  await requireAdmin();
  const { estado } = await searchParams;
  const current = TABS.find((t) => t.key === estado)?.key ?? 'todos';
  const db = await getDb();
  const rows = await db
    .select()
    .from(orders)
    .where(current === 'todos' ? undefined : eq(orders.status, current))
    .orderBy(desc(orders.createdAt))
    .limit(100);
  const fmtDate = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Mexico_City' });

  return (
    <>
      <nav aria-label="Filtrar" className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === 'todos' ? '/admin' : `/admin?estado=${t.key}`}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
              t.key === current ? 'border-oro bg-oro text-noche' : 'border-oro/30'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? <p className="mt-6 text-crema/60">No hay pedidos aquí.</p> : null}
      <ul className="mt-4 flex flex-col gap-3">
        {rows.map((o) => (
          <li key={o.id}>
            <Link
              href={`/admin/pedidos/${o.id}`}
              className="flex flex-col gap-1 rounded-lg border border-oro/25 p-4 active:bg-oro/10"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-display text-2xl">{o.number}</span>
                <span className="rounded bg-oro/15 px-2 py-0.5 text-xs text-oro">{STATUS_LABEL[o.status]}</span>
              </span>
              <span>
                {o.customerName} · {o.city}, {o.state}
                {o.isBusiness ? ' · Negocio' : ''}
              </span>
              <span className="flex justify-between text-sm text-crema/60">
                <span>{fmtDate.format(o.createdAt)}</span>
                <span>{formatMXN(o.totalCentavos ?? o.estimateSubtotal, 'es')}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
