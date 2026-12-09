'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { getProductById } from '@/lib/catalog/products';
import { formatMXN } from '@/lib/money';
import { minOrderQty, priceLine } from '@/lib/pricing';
import { MX_STATES } from '@/lib/mx-states';
import { submitOrderAction, type SubmitOrderResult } from '@/lib/orders/actions';
import { track } from '@/lib/analytics/events';
import { useCart } from './cart-store';
import { useAvailability } from './useAvailability';
import { clearOrderKey, orderKeyFor } from './order-key';

const field =
  'w-full rounded border border-oro/35 bg-black/30 px-3 py-3 text-base text-crema placeholder:text-crema/40 focus:border-oro focus:outline-none';
const labelCls = 'flex flex-col gap-1 text-sm text-crema/80';

export function OrderBuilder() {
  const t = useTranslations('order');
  const tc = useTranslations('cart');
  const locale = useLocale() as 'es' | 'en';
  const cart = useCart();
  const unavailable = useAvailability();
  const [isBusiness, setIsBusiness] = useState(false);
  const [state, action, pending] = useActionState<SubmitOrderResult | null, FormData>(async (prev, formData) => {
    // Same cart → same key, so double taps and retries after a lost response hit the same order.
    formData.set('idempotencyKey', orderKeyFor(String(formData.get('items') ?? '')));
    try {
      return await submitOrderAction(prev, formData);
    } catch {
      return { ok: false, errors: { form: 'network' } };
    }
  }, null);

  const success = state?.ok ? state : null;
  useEffect(() => {
    if (success) {
      cart.clear();
      clearOrderKey();
      track('order_submitted', { number: success.number });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success?.number]);

  if (success) {
    return (
      <section className="mx-auto max-w-xl rounded-lg border border-oro/40 bg-black/30 p-8 text-center">
        <h2 className="font-display text-4xl">{t('successTitle')}</h2>
        <p className="mt-4 text-crema/80">{t('successBody')}</p>
        <p data-testid="order-number" className="mt-1 font-display text-5xl text-oro">
          {success.number}
        </p>
        <p className="mt-5 text-crema/80">{t('successNext')}</p>
        <div className="mt-6 flex flex-col gap-3">
          <a
            href={success.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('whatsapp_click', { where: 'order_success' })}
            className="rounded bg-[#25d366] px-6 py-4 text-lg font-semibold text-white hover:brightness-110"
          >
            {t('continueWhatsapp')}
          </a>
          <a href={success.statusUrl} className="text-oro underline-offset-4 hover:underline">
            {t('viewStatus')}
          </a>
        </div>
      </section>
    );
  }

  // A saved cart can hold products that were hidden or lost their price since; skip those,
  // and lift anything below its case minimum up to it.
  const lines = cart.items
    .map((i) => {
      const p = getProductById(i.productId);
      const min = p ? minOrderQty(p) : null;
      return p && min !== null ? { p, min, priced: priceLine(p, Math.max(i.qty, min)) } : null;
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);

  if (!lines.length) {
    return (
      <section className="rounded-lg border border-dashed border-oro/40 p-10 text-center">
        <p className="font-display text-3xl">{t('empty')}</p>
        <div className="mt-6 flex flex-col items-center gap-3">
          <Link href="/productos" className="rounded bg-oro px-6 py-3 font-semibold text-noche hover:bg-crema">
            {t('emptyCta')}
          </Link>
          <Link href="/fiestas" className="text-oro hover:underline">
            {t('partyCta')}
          </Link>
        </div>
      </section>
    );
  }

  const subtotal = lines.reduce((s, l) => s + l.priced.lineTotal, 0);
  const errors = state && !state.ok ? state.errors : {};
  const err = (k: string) =>
    errors[k] ? (
      <span role="alert" className="text-sm text-[#ff9b85]">
        {t(`err_${errors[k]}` as 'err_name')}
      </span>
    ) : null;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
      <section aria-label={tc('badge')}>
        <ul className="flex flex-col divide-y divide-oro/15 rounded-lg border border-oro/25">
          {lines.map(({ p, min, priced }) => {
            const missing = p.wholesale ? p.wholesale.minQty - priced.qty : 0;
            return (
              <li key={p.id} data-testid={`cart-line-${p.id}`} className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl">{p.name[locale]}</p>
                    <p className="text-xs text-crema/60">{p.presentation[locale]}</p>
                    {unavailable[p.id] ? <p className="text-sm text-[#ff9b85]">{tc('soldOut')}</p> : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => cart.remove(p.id)}
                    className="text-xs text-crema/60 underline hover:text-oro"
                  >
                    {t('remove')}
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={t('decrease')}
                      disabled={min > 1 && priced.qty <= min}
                      onClick={() => cart.setQty(p.id, priced.qty - 1)}
                      className="h-10 w-10 rounded border border-oro/40 text-lg disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-lg">{priced.qty}</span>
                    <button
                      type="button"
                      aria-label={t('increase')}
                      onClick={() => cart.setQty(p.id, priced.qty + 1)}
                      className="h-10 w-10 rounded border border-oro/40 text-lg"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-right">
                    <span
                      className={`mr-2 rounded px-2 py-0.5 text-xs font-semibold ${
                        priced.tier === 'mayoreo' ? 'bg-agave text-crema' : 'bg-oro/20 text-oro'
                      }`}
                    >
                      {t(`tier_${priced.tier}`)}
                    </span>
                    <span className="text-sm text-crema/70">{formatMXN(priced.unitPrice, locale)}</span>
                    <p className="text-lg">{formatMXN(priced.lineTotal, locale)}</p>
                  </div>
                </div>
                {missing > 0 && missing <= 3 ? (
                  <p className="text-xs text-cempasuchil">{t('wholesaleHint', { n: missing })}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex items-baseline justify-between rounded-lg bg-black/30 p-4">
          <span className="text-crema/70">{t('subtotal')}</span>
          <span data-testid="cart-subtotal" className="font-display text-3xl">
            {formatMXN(subtotal, locale)}
          </span>
        </div>
        <p className="mt-2 text-sm text-crema/60">{t('shippingNote')}</p>
      </section>

      <section>
        <h2 className="font-display text-3xl">{t('detailsTitle')}</h2>
        <form
          // Submitted by hand (not via the action prop) so React never clears what the customer typed after an error.
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            startTransition(() => action(formData));
          }}
          className="mt-4 flex flex-col gap-4"
          noValidate
        >
          <input type="hidden" name="locale" value={locale} />
          <input
            type="hidden"
            name="items"
            value={JSON.stringify(lines.map((l) => ({ productId: l.p.id, qty: l.priced.qty })))}
          />
          <label className={labelCls}>
            {t('name')}
            <input name="customerName" autoComplete="name" className={field} />
            {err('name')}
          </label>
          <label className={labelCls}>
            {t('phone')}
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="374 102 3424" className={field} />
            <span className="text-xs text-crema/50">{t('phoneHint')}</span>
            {err('phone')}
          </label>
          <label className={labelCls}>
            {t('email')}
            <input name="email" type="email" autoComplete="email" className={field} />
            {err('email')}
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelCls}>
              {t('city')}
              <input name="city" autoComplete="address-level2" className={field} />
              {err('city')}
            </label>
            <label className={labelCls}>
              {t('state')}
              <select name="state" defaultValue="" className={field}>
                <option value="" disabled>
                  {t('statePlaceholder')}
                </option>
                {MX_STATES.map((s) => (
                  <option key={s} value={s} className="bg-noche">
                    {s}
                  </option>
                ))}
              </select>
              {err('state')}
            </label>
          </div>
          <label className={labelCls}>
            {t('postalCode')}
            <input name="postalCode" inputMode="numeric" autoComplete="postal-code" maxLength={5} className={field} />
            {err('postalCode')}
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              name="isBusiness"
              checked={isBusiness}
              onChange={(e) => setIsBusiness(e.target.checked)}
              className="h-5 w-5 accent-[#c9a24a]"
            />
            {t('business')}
          </label>
          {isBusiness ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelCls}>
                {t('businessName')}
                <input name="businessName" autoComplete="organization" className={field} />
              </label>
              <label className={labelCls}>
                {t('rfc')}
                <input name="rfc" maxLength={13} className={`${field} uppercase`} />
              </label>
            </div>
          ) : null}
          <label className={labelCls}>
            {t('notes')}
            <textarea name="notes" rows={3} className={field} />
          </label>
          {err('items')}
          {err('form')}
          <p className="text-xs text-crema/60">
            <Link href="/privacidad" className="underline">
              {t('privacy')}
            </Link>
          </p>
          <button
            type="submit"
            disabled={pending}
            className="rounded bg-oro px-6 py-4 text-lg font-semibold text-noche hover:bg-crema disabled:opacity-60"
          >
            {pending ? t('sending') : t('submit')}
          </button>
        </form>
      </section>
    </div>
  );
}
