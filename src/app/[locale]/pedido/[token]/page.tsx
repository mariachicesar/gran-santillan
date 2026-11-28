import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { getDb } from '@/lib/db/client';
import { getOrderByToken } from '@/lib/orders/service';
import { STATUS_FLOW } from '@/lib/orders/status';
import { getBankDetails } from '@/lib/email/notify';
import { getProductById } from '@/lib/catalog/products';
import { formatMXN } from '@/lib/money';
import { whatsappUrl } from '@/lib/whatsapp';
import { ReceiptUpload } from '@/components/order/ReceiptUpload';
import { CopyButton } from '@/components/CopyButton';

type Props = PageProps<'/[locale]/pedido/[token]'>;

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'status' });
  return { title: t('metaTitle'), robots: { index: false, follow: false } };
}

// Params include the private token (request data), so they are only read inside Suspense.
export default function OrderStatusPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-black/30" />}>
        <OrderStatus params={params} />
      </Suspense>
    </main>
  );
}

const NEXT_KEY = {
  nuevo: 'nuevoNext',
  cotizado: 'cotizadoNext',
  comprobante_recibido: 'comprobanteNext',
  pagado: 'pagadoNext',
  enviado: 'enviadoNext',
  entregado: 'entregadoNext',
  cancelado: 'canceladoNext',
} as const;

async function OrderStatus({ params }: { params: Props['params'] }) {
  const { locale, token } = (await params) as { locale: Locale; token: string };
  setRequestLocale(locale);
  const order = await getOrderByToken(await getDb(), token);
  if (!order) notFound();
  const t = await getTranslations('status');
  const bank = getBankDetails();
  const stepIndex = STATUS_FLOW.indexOf(order.status);
  const showPayment = order.status === 'cotizado' || order.status === 'comprobante_recibido';
  const total = order.totalCentavos ?? order.estimateSubtotal;

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="text-sm text-crema/60">{t('hello', { name: order.customerName })}</p>
        <h1 className="font-display text-5xl">{t('title', { number: order.number })}</h1>
        <p className="mt-3 text-lg text-crema/85">{t(NEXT_KEY[order.status])}</p>
      </header>

      {order.status !== 'cancelado' ? (
        <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Estado">
          {STATUS_FLOW.map((s, i) => (
            <li
              key={s}
              aria-current={i === stepIndex ? 'step' : undefined}
              className={`rounded border px-2 py-2 text-center text-xs ${
                i < stepIndex
                  ? 'border-agave bg-agave/30'
                  : i === stepIndex
                    ? 'border-oro bg-oro text-noche font-semibold'
                    : 'border-oro/20 text-crema/50'
              }`}
            >
              {t(`s_${s}`)}
            </li>
          ))}
        </ol>
      ) : null}

      {order.status === 'enviado' || order.status === 'entregado' ? (
        <section className="rounded-lg border border-agave/60 bg-agave/15 p-5">
          <p>
            <span className="text-crema/60">{t('carrier')}:</span> <strong>{order.carrier}</strong>
          </p>
          <p>
            <span className="text-crema/60">{t('tracking')}:</span> <strong>{order.trackingNumber}</strong>
          </p>
        </section>
      ) : null}

      <section className="rounded-lg border border-oro/25">
        <h2 className="border-b border-oro/20 px-5 py-3 font-display text-2xl">{t('items')}</h2>
        <ul className="divide-y divide-oro/10">
          {order.items.map((i) => {
            const p = getProductById(i.productId);
            return (
              <li key={i.id} className="flex justify-between gap-4 px-5 py-3">
                <span>
                  {i.qty} × {p ? `${p.name[locale]} (${p.presentation[locale]})` : i.productId}
                </span>
                <span>{formatMXN(i.lineTotal, locale)}</span>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-col gap-1 border-t border-oro/20 px-5 py-4">
          {order.totalCentavos == null ? (
            <p className="flex justify-between">
              <span className="text-crema/70">{t('estimate')}</span>
              <span>{formatMXN(order.estimateSubtotal, locale)}</span>
            </p>
          ) : (
            <>
              <p className="flex justify-between">
                <span className="text-crema/70">{t('shipping')}</span>
                <span>{formatMXN(order.shippingCentavos ?? 0, locale)}</span>
              </p>
              <p className="flex justify-between font-display text-2xl">
                <span>{t('total')}</span>
                <span>{formatMXN(total, locale)}</span>
              </p>
            </>
          )}
        </div>
      </section>

      {showPayment ? (
        <section data-testid="payment" className="rounded-lg border border-oro/50 bg-black/30 p-6">
          <h2 className="font-display text-3xl">{t('payTitle')}</h2>
          <p className="mt-2 text-crema/80">{t('payBody')}</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3">
            <dt className="text-crema/60">{t('total')}</dt>
            <dd className="font-display text-2xl">{formatMXN(total, locale)}</dd>
            <dt className="text-crema/60">{t('bank')}</dt>
            <dd>{bank.bankName}</dd>
            <dt className="text-crema/60">{t('clabe')}</dt>
            <dd className="flex flex-wrap items-center gap-2 font-mono">
              {bank.clabe} <CopyButton value={bank.clabe} label={t('copy')} done={t('copied')} />
            </dd>
            <dt className="text-crema/60">{t('beneficiary')}</dt>
            <dd>{bank.beneficiary}</dd>
            <dt className="text-crema/60">{t('reference')}</dt>
            <dd className="flex flex-wrap items-center gap-2 font-mono">
              {order.number} <CopyButton value={order.number} label={t('copy')} done={t('copied')} />
            </dd>
          </dl>
          {order.status === 'cotizado' ? (
            <div className="mt-6">
              <ReceiptUpload token={order.token} />
            </div>
          ) : null}
        </section>
      ) : null}

      <p className="text-center text-sm text-crema/70">
        {t('help')}{' '}
        <a href={whatsappUrl(`${order.number}`)} target="_blank" rel="noopener noreferrer" className="text-oro underline">
          {t('helpCta')}
        </a>
      </p>
    </div>
  );
}
