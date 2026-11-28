'use client';

import { useTranslations } from 'next-intl';

/** Placeholder until the cart exists (plan Task 8 wires it). */
export function AddToOrderButton({ productId }: { productId: string }) {
  const t = useTranslations('products');
  return (
    <button
      type="button"
      disabled
      data-product-id={productId}
      className="rounded bg-oro px-6 py-3 font-semibold text-noche disabled:opacity-60"
    >
      {t('addToOrder')}
    </button>
  );
}
