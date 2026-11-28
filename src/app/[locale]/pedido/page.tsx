import { getTranslations, setRequestLocale } from 'next-intl/server';
import { OrderBuilder } from '@/components/order/OrderBuilder';
import { pageMetadata } from '@/lib/page-meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/pedido'>) {
  return { ...(await pageMetadata((await params).locale, 'order', '/pedido')), robots: { index: false } };
}

export default async function OrderPage({ params }: PageProps<'/[locale]/pedido'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('order');
  const tc = await getTranslations('common');
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
      <h1 className="font-display text-5xl">{t('title')}</h1>
      <p className="mt-3 max-w-2xl text-crema/75">{t('lead')}</p>
      <div className="mt-10">
        <OrderBuilder />
      </div>
      <p className="mt-12 text-center text-xs font-semibold text-crema/60">{tc('legend')}</p>
    </main>
  );
}
