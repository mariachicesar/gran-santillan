import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PartyCalculator } from '@/components/order/PartyCalculator';
import { pageMetadata } from '@/lib/page-meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/fiestas'>) {
  return pageMetadata((await params).locale, 'party', '/fiestas');
}

export default async function PartyPage({ params }: PageProps<'/[locale]/fiestas'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('party');
  const tc = await getTranslations('common');
  return (
    <main className="flex-1 bg-gradient-to-b from-[#2a160b] to-noche">
      <div className="mx-auto max-w-4xl px-4 py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cempasuchil">{t('eventsTitle')}</p>
        <h1 className="mt-3 font-display text-5xl">{t('title')}</h1>
        <p className="mt-4 text-lg text-crema/80">{t('lead')}</p>
        <div className="mt-10">
          <PartyCalculator />
        </div>
        <p className="mt-10 text-center text-sm tracking-wide text-crema/70">{t('events')}</p>
        <p className="mt-10 text-center text-xs font-semibold text-crema/60">{tc('legend')}</p>
      </div>
    </main>
  );
}
