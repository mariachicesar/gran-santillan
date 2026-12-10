import fs from 'node:fs';
import path from 'node:path';
import { getProducts, getProductBySlug, getProductById } from '@/lib/catalog/products';
import { minOrderQty, priceLine } from '@/lib/pricing';

const products = getProducts();

test('nothing is called tequila: names, categories, slugs, presentations', () => {
  for (const p of products.filter((p) => p.legalCategory !== 'tequila')) {
    expect(`${p.name.es} ${p.name.en} ${p.slug} ${p.presentation.es} ${p.presentation.en}`).not.toMatch(/tequila/i);
  }
});

test('descriptions and alt text mention Tequila only as the town', () => {
  for (const p of products) {
    const texts = [p.description.es, p.description.en, ...p.images.flatMap((i) => [i.alt.es, i.alt.en])];
    for (const text of texts) {
      expect(text.replace(/(pueblo|town) de Tequila|of Tequila|Tequila, Jalisco/g, '')).not.toMatch(/tequila/i);
    }
  }
});

test('the agave spirits stay destilado de agave until certification is confirmed', () => {
  for (const p of products.filter((p) => p.line === 'destilados' || p.line === 'garrafas')) {
    expect(p.legalCategory).toBe('destilado_de_agave');
  }
});

test('slugs and ids are unique, hidden products included', () => {
  const all = [...products, ...['blanco-750', 'licor-mandarina-750', 'crema-taro-1l', 'barrica-1l'].map((id) => getProductById(id)!)];
  expect(new Set(all.map((p) => p.slug)).size).toBe(all.length);
  expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
});

test('every product has bilingual copy and every image exists with bilingual alt text', () => {
  for (const p of products) {
    for (const l of ['es', 'en'] as const) {
      expect(p.name[l]).toBeTruthy();
      expect(p.description[l]).toBeTruthy();
      expect(p.presentation[l]).toBeTruthy();
    }
    expect(p.images.length).toBeGreaterThan(0);
    for (const i of p.images) {
      expect(fs.existsSync(path.join('public', i.src))).toBe(true);
      expect(i.src).toMatch(/^\/products\/.+\.webp$/);
      expect(i.alt.es).toBeTruthy();
      expect(i.alt.en).toBeTruthy();
      expect(i.alt.es).not.toBe(i.alt.en);
    }
  }
});

test('prices are whole centavos and mayoreo is never above retail', () => {
  for (const p of products) {
    if (p.priceRetail !== null) expect(Number.isInteger(p.priceRetail)).toBe(true);
    if (p.wholesale) {
      expect(Number.isInteger(p.wholesale.unitPrice)).toBe(true);
      expect(p.wholesale.minQty).toBeGreaterThanOrEqual(2);
      if (p.priceRetail !== null) expect(p.wholesale.unitPrice).toBeLessThanOrEqual(p.priceRetail);
    }
  }
});

// From the client's "Lista de precios" (retail) and "Mayoreo · precio por caja (12 pzs.)".
test.each([
  ['blanco-750', 250, 2760],
  ['reposado-750', 300, 3360],
  ['anejo-750', 350, 3960],
  ['extra-anejo-750', 400, 4560],
  ['cristalino-750', 500, 5760],
])('%s: retail $%i, mayoreo $%i per case of 12', (slug, retail, mayoreoCase) => {
  const p = getProductBySlug(slug)!;
  expect(priceLine(p, 1).unitPrice).toBe(retail * 100);
  expect(priceLine(p, 11).tier).toBe('menudeo');
  expect(priceLine(p, 12)).toMatchObject({ tier: 'mayoreo', lineTotal: mayoreoCase * 100 });
});

// From "Precios de mayoreo · caja con 6 galones", read as per-garrafa prices from 6 up.
test.each([
  ['blanco-garrafa-5l', 350],
  ['reposado-garrafa-5l', 450],
  ['anejo-garrafa-5l', 500],
  ['extra-anejo-garrafa-5l', 650],
  ['cristalino-garrafa-5l', 750],
  ['cristalino-oro-garrafa-5l', 900],
  ['rosado-garrafa-5l', 900],
])('%s: $%i per garrafa, sold from 6', (slug, pesos) => {
  const p = getProductBySlug(slug)!;
  expect(p.sizeMl).toBe(5000);
  expect(p.priceRetail).toBeNull();
  expect(minOrderQty(p)).toBe(6);
  expect(priceLine(p, 6)).toMatchObject({ tier: 'mayoreo', unitPrice: pesos * 100 });
});

test('products the client has not priced cannot be ordered', () => {
  for (const slug of [
    'rosado-750',
    'anejo-cristalino-oro-750',
    'licor-de-membrillo',
    'licor-de-coco',
    'licor-de-mango',
    'licor-de-cafe',
    'licor-de-almendra',
    'crema-de-mazapan',
    'crema-de-chocolate',
    'crema-de-pistache',
    'miel-de-agave',
    'kit-coleccion-miniatura',
  ]) {
    const p = getProductBySlug(slug)!;
    expect(p, slug).toBeDefined();
    expect(minOrderQty(p), slug).toBeNull();
  }
});

test('distributor prices are not part of the catalog the browser downloads', () => {
  const json = JSON.stringify(products);
  expect(json).not.toMatch(/distribu/i);
  // Per-bottle distributor prices of the destilados (case of 12 ÷ 12), in centavos.
  for (const centavos of [20700, 25200, 29700, 34200, 43200]) expect(json).not.toContain(String(centavos));
});

test('old placeholder products are hidden but still resolve by id', () => {
  for (const [id, slug] of [
    ['blanco-750', 'blanco-cristal-750'],
    ['licor-mandarina-750', 'licor-de-mandarina'],
    ['crema-taro-1l', 'crema-de-taro'],
    ['barrica-1l', 'barrica-grabada-1l'],
  ]) {
    const p = getProductById(id)!;
    expect(p.hidden).toBe(true);
    expect(products).not.toContain(p);
    expect(getProductBySlug(slug)).toBeUndefined();
    expect(minOrderQty(p)).toBeNull();
  }
});

test('lookups work', () => {
  expect(getProductBySlug(products[0].slug)).toBe(products[0]);
  expect(getProductById(products[0].id)).toBe(products[0]);
  expect(getProductBySlug('nope')).toBeUndefined();
});
