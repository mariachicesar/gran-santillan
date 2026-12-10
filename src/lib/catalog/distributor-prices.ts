import 'server-only';
import type { PriceTier } from './types';

// Distribuidor prices from the client's "Lista de precios · Distribuidor" (case of 12, 10% under mayoreo),
// per piece in centavos. Server-only: spec §13 keeps distributor pricing off the public site, and the
// catalog in products.ts is bundled into client components. Only the admin quote editor reads these.
const perCaseOf12 = (casePesos: number): PriceTier => ({ unitPrice: (casePesos * 100) / 12, minQty: 12 });

const DISTRIBUTOR_PRICES: Record<string, PriceTier> = {
  'blanco-botella-750': perCaseOf12(2484),
  'reposado-750': perCaseOf12(3024),
  'anejo-750': perCaseOf12(3564),
  'extra-anejo-750': perCaseOf12(4104),
  'cristalino-750': perCaseOf12(5184),
  // TODO(owner): "Crema $1,944 por caja": which cremas and size? Not applied to any product yet.
  // TODO(owner): distributor prices for garrafas, licores and especiales.
};

export function getDistributorPrices(): Record<string, PriceTier> {
  return DISTRIBUTOR_PRICES;
}
