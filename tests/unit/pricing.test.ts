import { priceLine, estimateOrder } from '@/lib/pricing';
import { getProducts } from '@/lib/catalog/products';
import type { Product } from '@/lib/catalog/types';

const base = getProducts()[0];
const p: Product = { ...base, priceRetail: 50000, priceWholesale: 42000, wholesaleMinQty: 6 };

test('below the wholesale minimum uses the retail price', () => {
  expect(priceLine(p, 5)).toMatchObject({ tier: 'menudeo', unitPrice: 50000, lineTotal: 250000 });
});

test('at the wholesale minimum switches to the wholesale price', () => {
  expect(priceLine(p, 6)).toMatchObject({ tier: 'mayoreo', unitPrice: 42000, lineTotal: 252000 });
});

test('estimateOrder rejects unknown products', () => {
  expect(() => estimateOrder([{ productId: 'nope', qty: 1 }])).toThrow('UNKNOWN_PRODUCT');
});

test('estimateOrder rejects zero, negative and fractional quantities', () => {
  for (const qty of [0, -1, 1.5]) {
    expect(() => estimateOrder([{ productId: base.id, qty }])).toThrow('INVALID_QTY');
  }
});

test('estimateOrder sums priced lines', () => {
  const [a, b] = getProducts();
  const r = estimateOrder([
    { productId: a.id, qty: 1 },
    { productId: b.id, qty: 2 },
  ]);
  expect(r.subtotal).toBe(priceLine(a, 1).lineTotal + priceLine(b, 2).lineTotal);
  expect(r.lines).toHaveLength(2);
});
