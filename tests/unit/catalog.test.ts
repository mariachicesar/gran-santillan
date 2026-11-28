import { getProducts, getProductBySlug, getProductById } from '@/lib/catalog/products';

const products = getProducts();

test('only tequila-category products use the word tequila in their name', () => {
  for (const p of products.filter((p) => p.legalCategory !== 'tequila')) {
    expect(`${p.name.es} ${p.name.en}`).not.toMatch(/tequila/i);
  }
});

test('slugs and ids are unique', () => {
  expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
  expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
});

test('prices are sane', () => {
  for (const p of products) {
    expect(p.wholesaleMinQty).toBeGreaterThanOrEqual(2);
    expect(p.priceWholesale).toBeLessThanOrEqual(p.priceRetail);
    expect(Number.isInteger(p.priceRetail)).toBe(true);
  }
});

test('lookups work', () => {
  expect(getProductBySlug(products[0].slug)).toBe(products[0]);
  expect(getProductById(products[0].id)).toBe(products[0]);
  expect(getProductBySlug('nope')).toBeUndefined();
});
