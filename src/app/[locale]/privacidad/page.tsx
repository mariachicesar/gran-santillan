import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { privacy } from '@/content/legal';
import { LegalPage } from '@/components/LegalPage';
import { pageMetadata } from '@/lib/page-meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/privacidad'>) {
  return pageMetadata((await params).locale, 'privacy', '/privacidad');
}

export default async function PrivacyPage({ params }: PageProps<'/[locale]/privacidad'>) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations('privacy');
  return <LegalPage title={t('title')} sections={privacy[locale]} />;
}
