// TODO(owner): real product list, prices and photos. These are placeholders
// based on the banners. Every product stays `destilado_de_agave` (or licor/crema)
// until CRT certification is confirmed — see spec §9.
import type { Product } from './types';

const garrafa = { es: 'Garrafa 5 L', en: '5 L jug' };
const decanter = { es: 'Botella de cristal 750 ml', en: '750 ml crystal decanter' };

const products: Product[] = [
  {
    id: 'blanco-5l',
    slug: 'blanco-garrafa-5l',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Blanco', en: 'Blanco' },
    description: {
      es: 'Destilado de agave cristalino, fresco y directo del alambique familiar. El favorito de las fiestas.',
      en: 'Crystal-clear agave spirit, fresh from the family still. The party favorite.',
    },
    presentation: garrafa,
    sizeMl: 5000,
    priceRetail: 90000,
    priceWholesale: 78000,
    wholesaleMinQty: 6,
    images: ['/brand/banner.jpeg'],
  },
  {
    id: 'reposado-5l',
    slug: 'reposado-garrafa-5l',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Reposado', en: 'Reposado' },
    description: {
      es: 'Reposado en barrica de roble: notas de vainilla y madera, suave para brindar toda la noche.',
      en: 'Rested in oak: vanilla and wood notes, smooth enough to toast all night.',
    },
    presentation: garrafa,
    sizeMl: 5000,
    priceRetail: 105000,
    priceWholesale: 92000,
    wholesaleMinQty: 6,
    images: ['/brand/banner.jpeg'],
  },
  {
    id: 'anejo-5l',
    slug: 'anejo-garrafa-5l',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Añejo', en: 'Añejo' },
    description: {
      es: 'Añejado con paciencia para un color ámbar profundo y un final largo.',
      en: 'Patiently aged for a deep amber color and a long finish.',
    },
    presentation: garrafa,
    sizeMl: 5000,
    priceRetail: 125000,
    priceWholesale: 110000,
    wholesaleMinQty: 6,
    images: ['/brand/banner.jpeg'],
  },
  {
    id: 'blanco-750',
    slug: 'blanco-cristal-750',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Blanco Cristal', en: 'Blanco Crystal' },
    description: {
      es: 'Nuestro blanco en botella de cristal grabada. Para regalar o presumir en la mesa.',
      en: 'Our blanco in an engraved crystal bottle. Made for gifting and the head of the table.',
    },
    presentation: decanter,
    sizeMl: 750,
    priceRetail: 45000,
    priceWholesale: 38000,
    wholesaleMinQty: 12,
    images: ['/brand/banner.jpeg'],
  },
  {
    id: 'rosado-750',
    slug: 'rosado-750',
    line: 'rosado',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Rosado', en: 'Rosado' },
    description: {
      es: 'Destilado de agave rosado, 100% artesanal, elaborado en Tequila, Jalisco.',
      en: 'Rosé agave spirit, 100% handcrafted in Tequila, Jalisco.',
    },
    presentation: decanter,
    sizeMl: 750,
    priceRetail: 48000,
    priceWholesale: 40000,
    wholesaleMinQty: 12,
    images: ['/brand/banner2.jpeg'],
  },
  {
    id: 'licor-mandarina-750',
    slug: 'licor-de-mandarina',
    line: 'licores',
    legalCategory: 'licor',
    name: { es: 'Licor de Mandarina', en: 'Mandarin Liqueur' },
    description: {
      es: 'Licor de agave con mandarina natural. Dulce, cítrico y muy de sobremesa.',
      en: 'Agave liqueur with real mandarin. Sweet, citrusy, made for after dinner.',
    },
    presentation: { es: 'Botella 750 ml', en: '750 ml bottle' },
    sizeMl: 750,
    priceRetail: 32000,
    priceWholesale: 27000,
    wholesaleMinQty: 12,
    images: ['/brand/banner2.jpeg'],
  },
  {
    id: 'crema-coco-1l',
    slug: 'crema-de-coco',
    line: 'cremas',
    legalCategory: 'crema',
    name: { es: 'Crema de Coco', en: 'Coconut Cream Liqueur' },
    description: {
      es: 'Crema de licor de agave con coco. Sírvela bien fría.',
      en: 'Agave cream liqueur with coconut. Serve it ice cold.',
    },
    presentation: { es: 'Botella 1 L', en: '1 L bottle' },
    sizeMl: 1000,
    priceRetail: 30000,
    priceWholesale: 25000,
    wholesaleMinQty: 12,
    images: ['/brand/banner2.jpeg'],
  },
  {
    id: 'crema-taro-1l',
    slug: 'crema-de-taro',
    line: 'cremas',
    legalCategory: 'crema',
    name: { es: 'Crema de Taro', en: 'Taro Cream Liqueur' },
    description: {
      es: 'Crema de licor de agave con taro: suave, cremosa y diferente.',
      en: 'Agave cream liqueur with taro: smooth, creamy and different.',
    },
    presentation: { es: 'Botella 1 L', en: '1 L bottle' },
    sizeMl: 1000,
    priceRetail: 30000,
    priceWholesale: 25000,
    wholesaleMinQty: 12,
    images: ['/brand/banner2.jpeg'],
  },
  {
    id: 'barrica-1l',
    slug: 'barrica-grabada-1l',
    line: 'barricas',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Barrica Grabada', en: 'Engraved Barrel' },
    description: {
      es: 'Barrica de roble de 1 L grabada a mano con paisajes de Tequila. Se llena con el destilado que elijas.',
      en: 'A 1 L oak barrel hand-engraved with Tequila landscapes, filled with the spirit of your choice.',
    },
    presentation: { es: 'Barrica 1 L', en: '1 L barrel' },
    sizeMl: 1000,
    priceRetail: 85000,
    priceWholesale: 75000,
    wholesaleMinQty: 6,
    images: ['/brand/banner2.jpeg'],
  },
];

export function getProducts(): Product[] {
  return products;
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
