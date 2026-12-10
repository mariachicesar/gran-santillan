import { localBusinessJsonLd, organizationJsonLd, productJsonLd } from '@/lib/seo/jsonld';
import { getProductById, getProducts } from '@/lib/catalog/products';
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
  const p = getProductById('reposado-750')!;
  const ld = productJsonLd(p, 'en');
  expect(ld.offers).toMatchObject({ '@type': 'Offer', priceCurrency: 'MXN', price: '300.00' });
  expect(ld.offers).not.toHaveProperty('eligibleQuantity');
  expect(ld.url).toBe('https://gs.example/en/productos/reposado-750');
  expect(ld.image).toEqual(['https://gs.example/products/reposado-750/reposado.webp']);
});

test('a garrafa sold by the case offers its case price with the minimum quantity', () => {
  const ld = productJsonLd(getProductById('reposado-5l')!, 'es');
  expect(ld.offers).toMatchObject({ price: '450.00', eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 6 } });
  expect(ld.url).toBe('https://gs.example/es/productos/reposado-garrafa-5l');
});

test('a product without a confirmed price has no offer', () => {
  expect(productJsonLd(getProductById('licor-coco-750')!, 'es').offers).toBeUndefined();
});

test('licores are not called agave liqueurs, and no real product is labeled tequila', () => {
  expect(productJsonLd(getProductById('licor-membrillo-1l')!, 'es').category).toBe('Licor');
  for (const p of getProducts()) {
    for (const l of ['es', 'en'] as const) {
      const ld = productJsonLd(p, l);
      expect(JSON.stringify([ld.name, ld.category])).not.toMatch(/tequila/i);
    }
  }
});

test('local business has the Tequila address and phone', () => {
  const ld = localBusinessJsonLd();
  expect(ld.telephone).toBe('+52 33 1127 0372');
  expect(ld.image).toBe('https://gs.example/brand/hero.jpg');
  expect(ld.address).toMatchObject({ streetAddress: 'Morelos 52', addressLocality: 'Tequila', addressRegion: 'Jalisco', postalCode: '46400', addressCountry: 'MX' });
});

test('organization links to Facebook', () => {
  expect(organizationJsonLd().sameAs).toContain('https://www.facebook.com/profile.php?id=100063948375531');
});
