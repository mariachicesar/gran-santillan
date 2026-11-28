import { getTranslations, setRequestLocale } from 'next-intl/server';

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  return (
    <main className="flex-1 px-6 py-24">
      <h1 className="font-display text-5xl">{t('tagline')}</h1>
    </main>
  );
}
