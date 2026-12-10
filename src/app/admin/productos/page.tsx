import { Suspense } from 'react';
import { requireAdmin } from '@/lib/admin/auth';
import { adminSetAvailability } from '@/lib/admin/actions';
import { getDb } from '@/lib/db/client';
import { availability } from '@/lib/db/schema';
import { getProducts } from '@/lib/catalog/products';
import { formatMXN } from '@/lib/money';
import { SelectSaver } from '../SelectSaver';

const OPTIONS = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'agotado', label: 'Agotado' },
  { value: 'temporada', label: 'De temporada' },
];

export default function AdminProductsPage() {
  return (
    <main>
      <h1 className="font-display text-4xl">Productos</h1>
      <p className="mt-2 text-sm text-crema/60">
        Marca un producto como agotado para que no se pueda pedir en la página. Precios y fotos se cambian en el código.
      </p>
      <Suspense fallback={<p className="mt-6 text-crema/60">Cargando…</p>}>
        <ProductsList />
      </Suspense>
    </main>
  );
}

async function ProductsList() {
  await requireAdmin();
  const rows = await (await getDb()).select().from(availability);
  const state = Object.fromEntries(rows.map((r) => [r.productId, r.state]));
  return (
    <ul className="mt-6 flex flex-col gap-3">
      {getProducts().map((p) => {
        // Names repeat across presentations (Blanco bottle and garrafa), so the label carries both.
        const label = `Estado de ${p.name.es} · ${p.presentation.es}`;
        const price =
          p.priceRetail !== null
            ? formatMXN(p.priceRetail, 'es')
            : p.wholesale
              ? `${formatMXN(p.wholesale.unitPrice, 'es')} c/u · mínimo ${p.wholesale.minQty}`
              : 'Precio por confirmar';
        return (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-oro/25 p-4">
            <span>
              <span className="block font-semibold">{p.name.es}</span>
              <span className="text-xs text-crema/60">
                {p.presentation.es} · {price}
              </span>
            </span>
            <SelectSaver
              label={label}
              value={state[p.id] ?? 'disponible'}
              options={OPTIONS}
              save={adminSetAvailability.bind(null, p.id) as (v: string) => ReturnType<typeof adminSetAvailability>}
            />
          </li>
        );
      })}
    </ul>
  );
}
