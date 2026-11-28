import type { Locale } from '@/i18n/routing';
import type { LegalCategory, Product } from '@/lib/catalog/types';
import { BUSINESS, siteUrl } from '@/lib/site';

const CATEGORY: Record<LegalCategory, Record<Locale, string>> = {
  tequila: { es: 'Tequila', en: 'Tequila' },
  destilado_de_agave: { es: 'Destilado de agave', en: 'Agave spirit' },
  licor: { es: 'Licor de agave', en: 'Agave liqueur' },
  crema: { es: 'Crema de licor', en: 'Cream liqueur' },
};

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BUSINESS.name,
    url: siteUrl(),
    logo: `${siteUrl()}/brand/logo.jpeg`,
    sameAs: [BUSINESS.facebook],
  };
}

export function localBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: BUSINESS.name,
    url: siteUrl(),
    image: `${siteUrl()}/brand/banner.jpeg`,
    telephone: BUSINESS.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.street,
      addressLocality: BUSINESS.city,
      addressRegion: BUSINESS.region,
      postalCode: BUSINESS.postalCode,
      addressCountry: BUSINESS.country,
    },
    geo: { '@type': 'GeoCoordinates', ...BUSINESS.geo },
    areaServed: { '@type': 'Country', name: 'México' },
    sameAs: [BUSINESS.facebook],
  };
}

export function productJsonLd(p: Product, locale: Locale) {
  const url = `${siteUrl()}/${locale}/productos/${p.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${p.name[locale]} · ${p.presentation[locale]}`,
    description: p.description[locale],
    category: CATEGORY[p.legalCategory][locale],
    image: p.images.map((i) => `${siteUrl()}${i}`),
    brand: { '@type': 'Brand', name: BUSINESS.name },
    url,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'MXN',
      price: (p.priceRetail / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
      url,
      areaServed: 'MX',
    },
  };
}

/** Safe to drop into <script type="application/ld+json">. */
export function jsonLdScript(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
