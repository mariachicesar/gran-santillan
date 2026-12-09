'use client';

import { useActionState, useState } from 'react';
import { adminQuote, type AdminResult } from '@/lib/admin/actions';
import { formatMXN } from '@/lib/money';
import { applyDistributorPrices } from '@/lib/admin/distributor';
import type { PriceTier } from '@/lib/catalog/types';

type Line = { productId: string; qty: number; unitPrice: number };
type CatalogItem = { id: string; label: string; price: number };

const field = 'w-full rounded border border-oro/35 bg-black/30 px-2 py-2 text-base';
const toPesos = (c: number) => (c / 100).toFixed(2);
const toCentavos = (v: string) => Math.round((Number(v.replace(/[$,\s]/g, '')) || 0) * 100);

export function QuoteEditor({
  orderId,
  catalog,
  distributorPrices,
  initialItems,
  initialShipping,
  submitLabel,
}: {
  orderId: string;
  catalog: CatalogItem[];
  distributorPrices: Record<string, PriceTier>;
  initialItems: Line[];
  initialShipping: number;
  submitLabel: string;
}) {
  const [lines, setLines] = useState(initialItems.map((l) => ({ ...l, price: toPesos(l.unitPrice), qtyText: String(l.qty) })));
  const [shipping, setShipping] = useState(toPesos(initialShipping));
  const [adding, setAdding] = useState('');
  const [state, action, pending] = useActionState<AdminResult | null, FormData>(adminQuote.bind(null, orderId), null);

  const items: Line[] = lines.map((l) => ({
    productId: l.productId,
    qty: Math.max(0, Math.floor(Number(l.qtyText) || 0)),
    unitPrice: toCentavos(l.price),
  }));
  const total = items.reduce((s, i) => s + i.qty * i.unitPrice, 0) + toCentavos(shipping);
  const name = (id: string) => catalog.find((c) => c.id === id)?.label ?? id;
  const update = (i: number, patch: Partial<(typeof lines)[number]>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <form action={action} className="mt-3 flex flex-col gap-4">
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      {lines.map((l, i) => (
        <div key={l.productId} className="rounded border border-oro/20 p-3">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold">{name(l.productId)}</p>
            <button
              type="button"
              onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
              className="text-xs text-crema/60 underline"
            >
              Quitar
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs">
              Cantidad
              <input
                aria-label={`Cantidad ${l.productId}`}
                inputMode="numeric"
                value={l.qtyText}
                onChange={(e) => update(i, { qtyText: e.target.value })}
                className={field}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              Precio unitario ($)
              <input
                aria-label={`Precio unitario ${l.productId}`}
                inputMode="decimal"
                value={l.price}
                onChange={(e) => update(i, { price: e.target.value })}
                className={field}
              />
            </label>
          </div>
        </div>
      ))}
      {Object.keys(distributorPrices).length ? (
        <button
          type="button"
          onClick={() =>
            setLines((ls) =>
              applyDistributorPrices(
                ls.map((l) => ({ ...l, qty: Math.max(0, Math.floor(Number(l.qtyText) || 0)), unitPrice: toCentavos(l.price) })),
                distributorPrices,
              ).map((l) => ({ ...l, price: toPesos(l.unitPrice) })),
            )
          }
          className="self-start rounded border border-oro/60 px-3 py-2 text-sm text-oro"
        >
          Aplicar precio distribuidor (caja de 12)
        </button>
      ) : null}
      <div className="flex gap-2">
        <select value={adding} onChange={(e) => setAdding(e.target.value)} className={field} aria-label="Agregar producto">
          <option value="">Agregar producto…</option>
          {catalog
            .filter((c) => !lines.some((l) => l.productId === c.id))
            .map((c) => (
              <option key={c.id} value={c.id} className="bg-noche">
                {c.label}
              </option>
            ))}
        </select>
        <button
          type="button"
          disabled={!adding}
          onClick={() => {
            const c = catalog.find((x) => x.id === adding);
            if (c) setLines((ls) => [...ls, { productId: c.id, qty: 1, unitPrice: c.price, price: toPesos(c.price), qtyText: '1' }]);
            setAdding('');
          }}
          className="rounded border border-oro px-3 text-oro disabled:opacity-40"
        >
          +
        </button>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        Envío ($)
        <input
          name="shipping"
          aria-label="Envío"
          inputMode="decimal"
          value={shipping}
          onChange={(e) => setShipping(e.target.value)}
          className={field}
        />
      </label>
      <p data-testid="quote-total" className="font-display text-3xl">
        Total: {formatMXN(total, 'es')}
      </p>
      {state && !state.ok ? (
        <p role="alert" className="text-sm text-[#ff9b85]">
          {state.error}
        </p>
      ) : null}
      {state?.ok ? <p className="text-sm text-agave brightness-150">Cotización enviada</p> : null}
      <button type="submit" disabled={pending} className="rounded bg-oro px-4 py-3 font-semibold text-noche disabled:opacity-60">
        {submitLabel}
      </button>
    </form>
  );
}
