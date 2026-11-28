import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { terms } from '@/content/legal';
import { LegalPage } from '@/components/LegalPage';
import { pageMetadata } from '@/lib/page-meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/terminos'>) {
  return pageMetadata((await params).locale, 'terms', '/terminos');
}

export default async function TermsPage({ params }: PageProps<'/[locale]/terminos'>) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations('terms');
  return <LegalPage title={t('title')} sections={terms[locale]} />;
}
