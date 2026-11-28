'use client';

import { useId, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { getProducts } from '@/lib/catalog/products';
import { suggestForParty } from '@/lib/party';
import { track } from '@/lib/analytics/events';
import { useCart } from './cart-store';
import { useAvailability } from './useAvailability';

const field =
  'w-full rounded border border-cempasuchil/50 bg-black/30 px-3 py-3 text-lg text-crema focus:border-cempasuchil focus:outline-none';

export function PartyCalculator() {
  const t = useTranslations('party');
  const locale = useLocale() as 'es' | 'en';
  const cart = useCart();
  const unavailable = useAvailability();
  const jugs = getProducts().filter((p) => p.sizeMl === 5000 && !unavailable[p.id]);
  const [guests, setGuests] = useState('');
  const [hours, setHours] = useState('');
  const [productId, setProductId] = useState(jugs[0]?.id ?? '');
  const [added, setAdded] = useState(false);
  const ids = { g: useId(), h: useId(), p: useId() };

  const s = suggestForParty({ guests: Number(guests), hours: Number(hours) });

  return (
    <div className="rounded-lg border border-cempasuchil/50 bg-black/30 p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <label htmlFor={ids.g} className="flex flex-col gap-1 text-sm text-crema/80">
          {t('guests')}
          <input
            id={ids.g}
            type="number"
            inputMode="numeric"
            min={1}
            value={guests}
            onChange={(e) => {
              setGuests(e.target.value);
              setAdded(false);
            }}
            className={field}
          />
        </label>
        <label htmlFor={ids.h} className="flex flex-col gap-1 text-sm text-crema/80">
          {t('hours')}
          <input
            id={ids.h}
            type="number"
            inputMode="numeric"
            min={1}
            value={hours}
            onChange={(e) => {
              setHours(e.target.value);
              setAdded(false);
            }}
            className={field}
          />
        </label>
        <label htmlFor={ids.p} className="flex flex-col gap-1 text-sm text-crema/80">
          {t('product')}
          <select id={ids.p} value={productId} onChange={(e) => setProductId(e.target.value)} className={field}>
            {jugs.map((p) => (
              <option key={p.id} value={p.id} className="bg-noche">
                {p.name[locale]} · {p.presentation[locale]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p data-testid="party-result" aria-live="polite" className="mt-6 font-display text-3xl">
        {s.garrafas5L > 0
          ? t('result', { garrafas: s.garrafas5L, liters: s.liters.toLocaleString(locale === 'es' ? 'es-MX' : 'en-US') })
          : t('resultEmpty')}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={s.garrafas5L === 0 || !productId}
          onClick={() => {
            cart.add(productId, s.garrafas5L);
            setAdded(true);
            track('party_calc_used', { guests: Number(guests), hours: Number(hours), garrafas: s.garrafas5L });
          }}
          className="rounded bg-cempasuchil px-6 py-3 font-semibold text-noche hover:bg-crema disabled:opacity-50"
        >
          {t('add')}
        </button>
        {added ? (
          <p role="status" className="text-sm">
            {t('added')} ·{' '}
            <Link href="/pedido" className="text-cempasuchil underline">
              {t('goToOrder')}
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}
