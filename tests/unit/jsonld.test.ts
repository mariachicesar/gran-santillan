import { localBusinessJsonLd, organizationJsonLd, productJsonLd } from '@/lib/seo/jsonld';
import { getProductById } from '@/lib/catalog/products';
import type { Product } from '@/lib/catalog/types';

beforeEach(() => {
  process.env.NEXT_PUBLIC_SITE_URL = 'https://gs.example';
});

test('non-certified products are never labeled tequila', () => {
  const p = getProductById('blanco-5l')!;
  const ld = productJsonLd(p, 'es');
  expect(JSON.stringify([ld.name, ld.category])).not.toMatch(/tequila/i);
  expect(ld.category).toBe('Destilado de agave');
});

test('a certified product may be labeled tequila', () => {
  const p: Product = { ...getProductById('blanco-5l')!, legalCategory: 'tequila' };
  expect(productJsonLd(p, 'en').category).toBe('Tequila');
});

test('product offer is in MXN with the retail price and canonical URL', () => {
  const p = getProductById('reposado-5l')!;
  const ld = productJsonLd(p, 'en');
  expect(ld.offers).toMatchObject({ '@type': 'Offer', priceCurrency: 'MXN', price: '1050.00' });
  expect(ld.url).toBe('https://gs.example/en/productos/reposado-garrafa-5l');
});

test('local business has the Tequila address and phone', () => {
  const ld = localBusinessJsonLd();
  expect(ld.telephone).toBe('+52 374 102 3424');
  expect(ld.address).toMatchObject({ streetAddress: 'Morelos 52', addressLocality: 'Tequila', addressRegion: 'Jalisco', postalCode: '46400', addressCountry: 'MX' });
});

test('organization links to Facebook', () => {
  expect(organizationJsonLd().sameAs).toContain('https://www.facebook.com/profile.php?id=100063948375531');
});
