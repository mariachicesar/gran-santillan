import type { Product } from './catalog/types';
import { getProductById } from './catalog/products';

export type Tier = 'menudeo' | 'mayoreo';
export type PricedLine = { productId: string; qty: number; tier: Tier; unitPrice: number; lineTotal: number };

/** Smallest quantity the site can price: 1 with a retail price, the mayoreo minimum without one, null if unpriced. */
export function minOrderQty(p: Product): number | null {
  if (p.hidden) return null;
  if (p.priceRetail !== null) return 1;
  return p.wholesale?.minQty ?? null;
}

/**
 * Public pricing: mayoreo applies per product once its quantity reaches `wholesale.minQty` (spec §13).
 * Distributor prices never apply here; the admin applies them when quoting (lib/admin/distributor.ts).
 */
export function priceLine(p: Product, qty: number): PricedLine {
  const min = minOrderQty(p);
  if (min === null) throw new Error('NOT_ORDERABLE');
  if (qty < min) throw new Error('BELOW_MIN_QTY');
  const mayoreo = p.wholesale && qty >= p.wholesale.minQty;
  const unitPrice = mayoreo ? p.wholesale!.unitPrice : p.priceRetail!;
  return { productId: p.id, qty, tier: mayoreo ? 'mayoreo' : 'menudeo', unitPrice, lineTotal: unitPrice * qty };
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
