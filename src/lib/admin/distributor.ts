import type { PriceTier } from '@/lib/catalog/types';

/**
 * Re-prices quote lines at distributor prices where the quantity reaches the distributor minimum.
 * Other lines keep the price the admin already has.
 */
export function applyDistributorPrices<L extends { productId: string; qty: number; unitPrice: number }>(
  lines: L[],
  prices: Record<string, PriceTier>,
): L[] {
  return lines.map((l) => {
    const tier = prices[l.productId];
    return tier && l.qty >= tier.minQty ? { ...l, unitPrice: tier.unitPrice } : l;
  });
}
