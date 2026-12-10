export type Localized = { es: string; en: string };
export type ProductLine = 'destilados' | 'garrafas' | 'licores' | 'cremas' | 'especiales' | 'barricas';
/** `surtido`: a gift set that mixes destilados and cremas. */
export type LegalCategory = 'tequila' | 'destilado_de_agave' | 'licor' | 'crema' | 'surtido';

/** A volume price: `unitPrice` (centavos MXN per piece) applies to every piece once qty >= `minQty`. */
export type PriceTier = { unitPrice: number; minQty: number };

/** `fit: 'cover'` for wide stand-ins; product shots default to `contain` so no bottle gets cropped. */
export type ProductImage = { src: string; alt: Localized; fit?: 'cover' | 'contain' };

export type Product = {
  id: string;
  slug: string;
  line: ProductLine;
  legalCategory: LegalCategory;
  name: Localized;
  description: Localized;
  presentation: Localized;
  sizeMl: number;
  /** Alcohol by volume, percent. Omitted when the client hasn't given it. */
  abv?: number;
  /**
   * centavos MXN per piece. `null` = no single-piece price yet: the product can only be ordered at its
   * `wholesale.minQty` or more, or (with no wholesale tier either) not at all — the site sends people to WhatsApp.
   */
  priceRetail: number | null;
  /** Mayoreo. Public. (Distribuidor prices are server-only: see distributor-prices.ts.) */
  wholesale?: PriceTier;
  /** Pieces per case, for "caja con N" copy. */
  caseSize?: number;
  /** Kept so old orders still resolve, but not listed, not orderable and 404 on its own page. */
  hidden?: boolean;
  images: ProductImage[];
};
