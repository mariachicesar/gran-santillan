export type Localized = { es: string; en: string };
export type ProductLine = 'destilados' | 'licores' | 'cremas' | 'rosado' | 'barricas';
export type LegalCategory = 'tequila' | 'destilado_de_agave' | 'licor' | 'crema';

export type Product = {
  id: string;
  slug: string;
  line: ProductLine;
  legalCategory: LegalCategory;
  name: Localized;
  description: Localized;
  presentation: Localized;
  sizeMl: number;
  /** centavos MXN */
  priceRetail: number;
  /** centavos MXN, applies when qty >= wholesaleMinQty */
  priceWholesale: number;
  wholesaleMinQty: number;
  images: string[];
};
