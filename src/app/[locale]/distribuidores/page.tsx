import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LeadForm } from '@/components/leads/LeadForm';
import { pageMetadata } from '@/lib/page-meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/distribuidores'>) {
  return pageMetadata((await params).locale, 'distributors', '/distribuidores');
}

export default async function DistributorsPage({ params }: PageProps<'/[locale]/distribuidores'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('distributors');
  const why = [1, 2, 3].map((n) => ({
    title: t(`why${n}Title` as 'why1Title'),
    body: t(`why${n}Body` as 'why1Body'),
  }));

  return (
    <main className="flex-1">
      <section className="bg-crema text-noche">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h1 className="font-display text-5xl sm:text-6xl">{t('title')}</h1>
          <p className="mt-4 max-w-3xl text-lg text-noche/80">{t('lead')}</p>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {why.map((w) => (
              <li key={w.title} className="rounded-lg border border-noche/15 bg-white/50 p-6">
                <h2 className="font-display text-2xl">{w.title}</h2>
                <p className="mt-2 text-noche/75">{w.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-14">
        <h2 className="font-display text-4xl">{t('formTitle')}</h2>
        <p className="mt-2 text-sm text-crema/65">{t('formNote')}</p>
        <div className="mt-8">
          <LeadForm kind="distribuidor" />
        </div>
      </section>
    </main>
  );
}
