import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

/** Canonical + hreflang alternates for a locale-prefixed path (path starts with "/" or is ""). */
export function localeAlternates(locale: string, path: string): Metadata['alternates'] {
  return {
    canonical: `/${locale}${path}`,
    languages: { es: `/es${path}`, en: `/en${path}`, 'x-default': `/es${path}` },
  };
}

/** Title + description from a message namespace that has `metaTitle` / `metaDescription`. */
export async function pageMetadata(locale: string, namespace: string, path: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace });
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: localeAlternates(locale, path),
    openGraph: { title: t('metaTitle'), description: t('metaDescription'), locale: locale === 'es' ? 'es_MX' : 'en_US' },
  };
}
