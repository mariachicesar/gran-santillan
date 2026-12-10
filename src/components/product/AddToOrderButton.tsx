'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCart } from '@/components/order/cart-store';
import { useAvailability } from '@/components/order/useAvailability';
import { track } from '@/lib/analytics/events';

/** `minQty`: products sold only by the case (no single-piece price) can't be added below it. */
export function AddToOrderButton({ productId, minQty = 1, defaultQty = minQty }: { productId: string; minQty?: number; defaultQty?: number }) {
  const t = useTranslations('cart');
  const tp = useTranslations('products');
  const cart = useCart();
  const unavailable = useAvailability()[productId];
  const [qty, setQty] = useState(String(defaultQty));
  const [added, setAdded] = useState(false);
  const id = useId();

  if (unavailable) {
    return (
      <p className="rounded border border-oro/30 px-4 py-3 text-sm text-crema/80">
        {unavailable === 'agotado' ? t('soldOut') : t('seasonal')}
      </p>
    );
  }

  const n = Math.max(minQty, Math.floor(Number(qty) || minQty));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end gap-3">
        <label htmlFor={id} className="flex flex-col gap-1 text-xs uppercase tracking-widest text-crema/70">
          {t('qty')}
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={minQty}
            max={999}
            value={qty}
            onChange={(e) => {
              setQty(e.target.value);
              setAdded(false);
            }}
            className="w-24 rounded border border-oro/40 bg-transparent px-3 py-3 text-base text-crema"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            cart.add(productId, n);
            setAdded(true);
            track('order_started', { productId, qty: n });
          }}
          className="rounded bg-oro px-6 py-3 font-semibold text-noche hover:bg-crema"
        >
          {t('add')}
        </button>
      </div>
      {minQty > 1 ? <p className="text-xs text-crema/60">{tp('minQty', { qty: minQty })}</p> : null}
      {added ? (
        <p role="status" className="text-sm text-agave brightness-150">
          {t('added')} ·{' '}
          <Link href="/pedido" className="text-oro underline">
            {t('viewOrder')}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
