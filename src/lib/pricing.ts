import type { Product } from './catalog/types';
import { getProductById } from './catalog/products';

export type Tier = 'menudeo' | 'mayoreo';
export type PricedLine = { productId: string; qty: number; tier: Tier; unitPrice: number; lineTotal: number };

/** Wholesale applies per product once its quantity reaches `wholesaleMinQty` (spec §13 assumption). */
export function priceLine(p: Product, qty: number): PricedLine {
  const tier: Tier = qty >= p.wholesaleMinQty ? 'mayoreo' : 'menudeo';
  const unitPrice = tier === 'mayoreo' ? p.priceWholesale : p.priceRetail;
  return { productId: p.id, qty, tier, unitPrice, lineTotal: unitPrice * qty };
}

export function estimateOrder(lines: { productId: string; qty: number }[]): {
  lines: PricedLine[];
  subtotal: number;
} {
  const priced = lines.map(({ productId, qty }) => {
    const p = getProductById(productId);
    if (!p) throw new Error('UNKNOWN_PRODUCT');
    if (!Number.isInteger(qty) || qty < 1) throw new Error('INVALID_QTY');
    return priceLine(p, qty);
  });
  return { lines: priced, subtotal: priced.reduce((s, l) => s + l.lineTotal, 0) };
}
