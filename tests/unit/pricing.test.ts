import { priceLine, estimateOrder, minOrderQty } from '@/lib/pricing';
import { getProductById } from '@/lib/catalog/products';
import type { Product } from '@/lib/catalog/types';

const base = getProductById('reposado-750')!;
const p: Product = { ...base, priceRetail: 50000, wholesale: { unitPrice: 42000, minQty: 6 } };
const caseOnly: Product = { ...base, priceRetail: null, wholesale: { unitPrice: 35000, minQty: 6 } };
const unpriced: Product = { ...base, priceRetail: null, wholesale: undefined };

test('below the wholesale minimum uses the retail price', () => {
  expect(priceLine(p, 5)).toMatchObject({ tier: 'menudeo', unitPrice: 50000, lineTotal: 250000 });
});

test('at the wholesale minimum switches to the wholesale price', () => {
  expect(priceLine(p, 6)).toMatchObject({ tier: 'mayoreo', unitPrice: 42000, lineTotal: 252000 });
});

test('a product with only a retail price stays retail at any quantity', () => {
  const retailOnly: Product = { ...p, wholesale: undefined };
  expect(priceLine(retailOnly, 100)).toMatchObject({ tier: 'menudeo', unitPrice: 50000 });
});

test('a case-only product starts at its case minimum', () => {
  expect(minOrderQty(caseOnly)).toBe(6);
  expect(() => priceLine(caseOnly, 5)).toThrow('BELOW_MIN_QTY');
  expect(priceLine(caseOnly, 6)).toMatchObject({ tier: 'mayoreo', unitPrice: 35000, lineTotal: 210000 });
});

test('a product without any price cannot be priced', () => {
  expect(minOrderQty(unpriced)).toBeNull();
  expect(() => priceLine(unpriced, 1)).toThrow('NOT_ORDERABLE');
});

test('a hidden product cannot be priced', () => {
  expect(minOrderQty({ ...p, hidden: true })).toBeNull();
  expect(() => priceLine({ ...p, hidden: true }, 1)).toThrow('NOT_ORDERABLE');
});

test('estimateOrder rejects unknown products', () => {
  expect(() => estimateOrder([{ productId: 'nope', qty: 1 }])).toThrow('UNKNOWN_PRODUCT');
});

test('estimateOrder rejects zero, negative and fractional quantities', () => {
  for (const qty of [0, -1, 1.5]) {
    expect(() => estimateOrder([{ productId: base.id, qty }])).toThrow('INVALID_QTY');
  }
});

test('estimateOrder rejects unpriced products and garrafas below the case', () => {
  expect(() => estimateOrder([{ productId: 'licor-coco-750', qty: 1 }])).toThrow('NOT_ORDERABLE');
  expect(() => estimateOrder([{ productId: 'blanco-5l', qty: 2 }])).toThrow('BELOW_MIN_QTY');
});

test('estimateOrder sums priced lines', () => {
  const r = estimateOrder([
    { productId: 'reposado-750', qty: 1 },
    { productId: 'blanco-5l', qty: 6 },
  ]);
  expect(r.subtotal).toBe(30000 + 6 * 35000);
  expect(r.lines).toHaveLength(2);
});
