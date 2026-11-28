import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/page-meta';
import { LeadForm } from '@/components/leads/LeadForm';

export async function generateMetadata({ params }: PageProps<'/[locale]/mayoreo'>) {
  return pageMetadata((await params).locale, 'wholesale', '/mayoreo');
}

export default async function WholesalePage({ params }: PageProps<'/[locale]/mayoreo'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('wholesale');
  const tc = await getTranslations('common');
  const tl = await getTranslations('lead');
  const steps = [t('step1'), t('step2'), t('step3'), t('step4')];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14">
      <h1 className="font-display text-5xl">{t('title')}</h1>
      <p className="mt-3 max-w-2xl text-lg text-crema/80">{t('lead')}</p>

      <section className="mt-12 rounded-lg border border-oro/30 bg-black/30 p-8">
        <h2 className="font-display text-3xl">{t('howTitle')}</h2>
        <p className="mt-3 text-crema/80">{t('howBody')}</p>
        <ol className="mt-8 grid gap-4 sm:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s} className="flex flex-col gap-2 rounded border border-oro/20 p-4">
              <span className="font-display text-4xl text-oro">{i + 1}</span>
              <span className="text-sm">{s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-crema/70">{t('invoice')}</p>
        <Link href="/pedido" className="mt-6 inline-block rounded bg-oro px-6 py-3 font-semibold text-noche hover:bg-crema">
          {t('orderCta')}
        </Link>
      </section>

      <section className="mt-12 rounded-lg border border-oro/30 p-8">
        <h2 className="font-display text-3xl">{tl('wholesaleTitle')}</h2>
        <p className="mt-2 text-crema/75">{tl('wholesaleLead')}</p>
        <div className="mt-6">
          <LeadForm kind="mayoreo" />
        </div>
      </section>

      <p className="mt-10 text-crema/80">
        <Link href="/distribuidores" className="text-oro hover:underline">
          {t('distributorNote')} →
        </Link>
      </p>
      <p className="mt-12 text-xs font-semibold text-crema/60">{tc('legend')}</p>
    </main>
  );
}
