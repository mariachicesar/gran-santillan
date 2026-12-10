// Real catalog from the client's ads and price lists (Dec 2026). Every `TODO(owner)` below is a fact
// the client hasn't given us yet: don't fill it in by guessing.
//
// Naming: no product is called "Tequila" in its name, category or structured data. The agave spirits
// stay `destilado_de_agave` until the client confirms CRT certification and a NOM (spec §9) — their
// labels say "Destilado de Agave" and 34% Alc. Vol. is below the NOM-006 tequila minimum of 35%.
import type { Localized, PriceTier, Product, ProductImage } from './types';

const BOTTLE_750 = { es: 'Botella 750 ml', en: '750 ml bottle' };
const CRYSTAL_750 = { es: 'Botella de cristal 750 ml', en: '750 ml crystal decanter' };
const BOTTLE_1L = { es: 'Botella 1 L', en: '1 L bottle' };
const GARRAFA = { es: 'Garrafa 5 L', en: '5 L jug' };

/** Prices in the client's lists are whole pesos; the catalog stores centavos. */
const mxn = (pesos: number) => pesos * 100;
/** Case price (12 pieces) from the mayoreo list, as a per-piece tier. */
const perCaseOf12 = (casePesos: number): PriceTier => ({ unitPrice: mxn(casePesos) / 12, minQty: 12 });

const img = (slug: string, file: string, alt: Localized): ProductImage => ({ src: `/products/${slug}/${file}.webp`, alt });

// TODO(owner): no photo yet. Bottle line-up from the brand banner, cropped below its headline.
const placeholder = (name: Localized): ProductImage => ({
  src: '/products/_placeholder/familia.webp',
  fit: 'cover',
  alt: {
    es: `Familia de botellas y garrafas El Gran Santillán (foto provisional de ${name.es})`,
    en: `El Gran Santillán bottles and jugs (stand-in photo for ${name.en})`,
  },
});

// ─── Destilados de agave, 750 ml ─────────────────────────────────────────────────────────────
// Retail and mayoreo (case of 12) from the client's price lists. Distribuidor prices live server-side in
// distributor-prices.ts: this file is bundled into client components.
// The lists say "Tequila Blanco" etc.; the site drops the word (see header).

const destiladosBotella: Product[] = [
  {
    // Not `blanco-750`: that id belongs to the old placeholder "Blanco Cristal" kept below for old orders.
    id: 'blanco-botella-750',
    slug: 'blanco-750',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Blanco', en: 'Blanco' },
    // TODO(owner): tasting notes for the Blanco.
    description: {
      es: 'Nuestro destilado de agave blanco, sin reposo: el punto de partida de la casa El Gran Santillán.',
      en: 'Our unaged blanco agave spirit: where the El Gran Santillán house style begins.',
    },
    // TODO(owner): bottle size and ABV not on the price list; 750 ml assumed from the other bottles.
    presentation: BOTTLE_750,
    sizeMl: 750,
    priceRetail: mxn(250),
    wholesale: perCaseOf12(2760),
    caseSize: 12,
    images: [placeholder({ es: 'Blanco', en: 'Blanco' })],
  },
  {
    id: 'reposado-750',
    slug: 'reposado-750',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Reposado', en: 'Reposado' },
    description: {
      es: 'Carácter firme y equilibrado. Reposa en barricas de roble y regala notas de madera, vainilla y caramelo con un final ligeramente dulce.',
      en: 'Firm and balanced. Rested in oak barrels for notes of wood, vanilla and caramel and a gently sweet finish.',
    },
    presentation: BOTTLE_750,
    sizeMl: 750,
    abv: 34,
    priceRetail: mxn(300),
    wholesale: perCaseOf12(3360),
    caseSize: 12,
    images: [
      img('reposado-750', 'reposado', {
        es: 'Botella de Reposado El Gran Santillán, destilado de agave, 750 ml, con tapón de madera y etiqueta metálica',
        en: 'Bottle of El Gran Santillán Reposado agave spirit, 750 ml, with a wooden stopper and metal label',
      }),
    ],
  },
  {
    id: 'anejo-750',
    slug: 'anejo-750',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Añejo', en: 'Añejo' },
    description: {
      es: 'Profundo y equilibrado. Añejado en barricas de roble para un sabor suave y complejo: madera, vainilla, caramelo y un dejo dulce.',
      en: 'Deep and balanced. Aged in oak barrels for a smooth, complex profile of wood, vanilla, caramel and a hint of sweetness.',
    },
    presentation: BOTTLE_750,
    sizeMl: 750,
    abv: 34,
    priceRetail: mxn(350),
    wholesale: perCaseOf12(3960),
    caseSize: 12,
    images: [
      img('anejo-750', 'anejo', {
        es: 'Botella de Añejo El Gran Santillán, destilado de agave color ámbar, 750 ml',
        en: 'Bottle of El Gran Santillán Añejo, an amber agave spirit, 750 ml',
      }),
    ],
  },
  {
    id: 'extra-anejo-750',
    slug: 'extra-anejo-750',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Extra Añejo', en: 'Extra Añejo' },
    // TODO(owner): tasting notes and aging time for the Extra Añejo.
    description: {
      es: 'Nuestra expresión de mayor añejamiento en barrica, para las ocasiones que se recuerdan.',
      en: 'Our longest barrel-aged expression, for the occasions worth remembering.',
    },
    // TODO(owner): bottle size and ABV not on the price list; 750 ml assumed from the other bottles.
    presentation: BOTTLE_750,
    sizeMl: 750,
    priceRetail: mxn(400),
    wholesale: perCaseOf12(4560),
    caseSize: 12,
    images: [placeholder({ es: 'Extra Añejo', en: 'Extra Añejo' })],
  },
  {
    id: 'cristalino-750',
    slug: 'cristalino-750',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Cristalino', en: 'Cristalino' },
    // TODO(owner): confirm this $500 bottle is the plain Cristalino (not the gold-flake one) and add tasting notes.
    description: {
      es: 'Destilado de agave añejado y filtrado hasta quedar cristalino: la suavidad de la barrica con una transparencia total.',
      en: 'An aged agave spirit filtered crystal-clear: the smoothness of the barrel with complete clarity.',
    },
    // TODO(owner): bottle size and ABV not on the price list; 750 ml assumed from the other bottles.
    presentation: BOTTLE_750,
    sizeMl: 750,
    priceRetail: mxn(500),
    wholesale: perCaseOf12(5760),
    caseSize: 12,
    images: [placeholder({ es: 'Cristalino', en: 'Cristalino' })],
  },
  {
    id: 'anejo-cristalino-oro-750',
    slug: 'anejo-cristalino-oro-750',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Añejo Cristalino con hojuelas de oro', en: 'Añejo Cristalino with gold flakes' },
    description: {
      es: 'Añejo filtrado hasta lograr una transparencia excepcional sin perder su carácter, realzado con finas hojuelas de oro. Una botella para celebrar.',
      en: 'An añejo filtered to exceptional clarity without losing its character, finished with fine gold flakes. A bottle made for celebrations.',
    },
    presentation: CRYSTAL_750,
    sizeMl: 750,
    abv: 34,
    // TODO(owner): no bottle price in the lists (only the 5 L garrafa). Shown as "precio por confirmar".
    priceRetail: null,
    caseSize: 12,
    images: [
      img('anejo-cristalino-oro-750', 'anejo-cristalino-oro', {
        es: 'Decantador de cristal de Añejo Cristalino El Gran Santillán con hojuelas de oro suspendidas, 750 ml',
        en: 'Crystal decanter of El Gran Santillán Añejo Cristalino with suspended gold flakes, 750 ml',
      }),
    ],
  },
  {
    id: 'rosado-750',
    slug: 'rosado-750',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Rosado', en: 'Rosado' },
    description: {
      es: 'Destilado de agave 100% artesanal, añejado en barricas de roble y presentado en un decantador de cristal grabado. Elaborado en Tequila, Jalisco.',
      en: '100% handcrafted agave spirit, aged in oak barrels and presented in an engraved crystal decanter. Made in Tequila, Jalisco.',
    },
    presentation: CRYSTAL_750,
    sizeMl: 750,
    abv: 34,
    // TODO(owner): no bottle price in the lists (only the 5 L garrafa). Shown as "precio por confirmar".
    priceRetail: null,
    caseSize: 12,
    images: [
      img('rosado-750', 'rosado', {
        es: 'Decantador de cristal grabado con Rosado El Gran Santillán, destilado de agave de color rosa, 750 ml',
        en: 'Engraved crystal decanter of El Gran Santillán Rosado, a pink agave spirit, 750 ml',
      }),
    ],
  },
];

// ─── Garrafas 5 L ────────────────────────────────────────────────────────────────────────────
// From the list titled "Precios de mayoreo · caja con 6 galones": read literally as the per-garrafa price
// when buying a case of 6. TODO(owner): single-garrafa price (until then the minimum order is 6).

type GarrafaSpec = { id: string; slug: string; name: Localized; pesos: number };
const GARRAFAS: GarrafaSpec[] = [
  // ids and slugs of the first three are unchanged from the placeholder catalog so old orders resolve.
  { id: 'blanco-5l', slug: 'blanco-garrafa-5l', name: { es: 'Blanco', en: 'Blanco' }, pesos: 350 },
  { id: 'reposado-5l', slug: 'reposado-garrafa-5l', name: { es: 'Reposado', en: 'Reposado' }, pesos: 450 },
  { id: 'anejo-5l', slug: 'anejo-garrafa-5l', name: { es: 'Añejo', en: 'Añejo' }, pesos: 500 },
  { id: 'extra-anejo-5l', slug: 'extra-anejo-garrafa-5l', name: { es: 'Extra Añejo', en: 'Extra Añejo' }, pesos: 650 },
  { id: 'cristalino-5l', slug: 'cristalino-garrafa-5l', name: { es: 'Cristalino', en: 'Cristalino' }, pesos: 750 },
  {
    id: 'cristalino-oro-5l',
    slug: 'cristalino-oro-garrafa-5l',
    name: { es: 'Cristalino con hojuelas de oro', en: 'Cristalino with gold flakes' },
    pesos: 900,
  },
  { id: 'rosado-5l', slug: 'rosado-garrafa-5l', name: { es: 'Rosado', en: 'Rosado' }, pesos: 900 },
];

const garrafas: Product[] = GARRAFAS.map(({ id, slug, name, pesos }) => ({
  id,
  slug,
  line: 'garrafas',
  legalCategory: 'destilado_de_agave',
  name,
  description: {
    es: `${name.es} en garrafa de 5 litros, para fiestas, eventos y negocios. Se vende por caja de 6 garrafas.`,
    en: `${name.en} in a 5-liter jug, for parties, events and businesses. Sold by the case of 6 jugs.`,
  },
  presentation: GARRAFA,
  sizeMl: 5000,
  // TODO(owner): ABV of the garrafas.
  priceRetail: null,
  wholesale: { unitPrice: mxn(pesos), minQty: 6 },
  caseSize: 6,
  // TODO(owner): photo of the 5 L garrafas.
  images: [placeholder(name)],
}));

// ─── Licores, 15% Alc. Vol. ──────────────────────────────────────────────────────────────────
// TODO(owner): prices for every licor (not in any list yet). Shown as "precio por confirmar".

const licores: Product[] = [
  {
    id: 'licor-membrillo-1l',
    slug: 'licor-de-membrillo',
    line: 'licores',
    legalCategory: 'licor',
    name: { es: 'Licor de Membrillo', en: 'Quince Liqueur' },
    description: {
      es: 'Elaborado con membrillos cuidadosamente seleccionados: dulce, suave y delicado. Disfrútalo solo, con hielo o en coctelería.',
      en: 'Made with carefully selected quinces: sweet, smooth and delicate. Enjoy it neat, on the rocks or in cocktails.',
    },
    presentation: BOTTLE_1L,
    sizeMl: 1000,
    abv: 15,
    priceRetail: null,
    images: [
      img('licor-de-membrillo', 'membrillo', {
        es: 'Botella de 1 L de Licor de Membrillo El Gran Santillán junto a membrillos frescos',
        en: '1 L bottle of El Gran Santillán Quince Liqueur next to fresh quinces',
      }),
    ],
  },
  {
    id: 'licor-coco-750',
    slug: 'licor-de-coco',
    line: 'licores',
    legalCategory: 'licor',
    name: { es: 'Licor de Coco', en: 'Coconut Liqueur' },
    description: {
      es: 'Elaborado con coco cuidadosamente seleccionado: suave, dulce y refrescante. Disfrútalo solo, con hielo o en coctelería.',
      en: 'Made with carefully selected coconut: smooth, sweet and refreshing. Enjoy it neat, on the rocks or in cocktails.',
    },
    presentation: BOTTLE_750,
    sizeMl: 750,
    abv: 15,
    priceRetail: null,
    images: [
      img('licor-de-coco', 'coco-1', {
        es: 'Botella de 750 ml de Licor de Coco El Gran Santillán con un coco abierto',
        en: '750 ml bottle of El Gran Santillán Coconut Liqueur with an open coconut',
      }),
      img('licor-de-coco', 'coco-2', {
        es: 'Licor de Coco El Gran Santillán servido en un caballito, frente a un campo de agave',
        en: 'El Gran Santillán Coconut Liqueur poured in a shot glass in front of an agave field',
      }),
      img('licor-de-coco', 'coco-3', {
        es: 'Botella de Licor de Coco El Gran Santillán entre cocos partidos y hojas de palma',
        en: 'Bottle of El Gran Santillán Coconut Liqueur among split coconuts and palm leaves',
      }),
    ],
  },
  {
    id: 'licor-mango-750',
    slug: 'licor-de-mango',
    line: 'licores',
    legalCategory: 'licor',
    name: { es: 'Licor de Mango', en: 'Mango Liqueur' },
    description: {
      es: 'Elaborado con mangos cuidadosamente seleccionados: tropical, dulce y refrescante. Disfrútalo solo, con hielo o en coctelería.',
      en: 'Made with carefully selected mangoes: tropical, sweet and refreshing. Enjoy it neat, on the rocks or in cocktails.',
    },
    presentation: BOTTLE_750,
    sizeMl: 750,
    abv: 15,
    priceRetail: null,
    images: [
      img('licor-de-mango', 'mango-1', {
        es: 'Botella de 750 ml de Licor de Mango El Gran Santillán junto a mangos maduros',
        en: '750 ml bottle of El Gran Santillán Mango Liqueur next to ripe mangoes',
      }),
      img('licor-de-mango', 'mango-2', {
        es: 'Licor de Mango El Gran Santillán con un vaso con hielo y mango en cubos',
        en: 'El Gran Santillán Mango Liqueur with a glass over ice and diced mango',
      }),
    ],
  },
  {
    id: 'licor-cafe-1l',
    slug: 'licor-de-cafe',
    line: 'licores',
    legalCategory: 'licor',
    name: { es: 'Licor de Café', en: 'Coffee Liqueur' },
    description: {
      es: 'Elaborado con granos de café seleccionados: intenso, suave y aromático. Disfrútalo solo, con hielo o en coctelería.',
      en: 'Made with selected coffee beans: intense, smooth and aromatic. Enjoy it neat, on the rocks or in cocktails.',
    },
    presentation: BOTTLE_1L,
    sizeMl: 1000,
    abv: 15,
    priceRetail: null,
    // TODO(owner): photo f372e62e shows a 750 ml glass bottle of Licor de Café. Left out until the client
    // says whether that's a second presentation; it would mislead on a 1 L product page.
    images: [
      img('licor-de-cafe', 'cafe', {
        es: 'Botella de 1 L de Licor de Café El Gran Santillán rodeada de granos de café',
        en: '1 L bottle of El Gran Santillán Coffee Liqueur surrounded by coffee beans',
      }),
    ],
  },
  {
    id: 'licor-almendra-1l',
    slug: 'licor-de-almendra',
    line: 'licores',
    legalCategory: 'licor',
    name: { es: 'Licor de Almendra', en: 'Almond Liqueur' },
    description: {
      es: 'Elaborado con almendras cuidadosamente seleccionadas: dulce, suave y delicado. Disfrútalo solo, con hielo o en coctelería.',
      en: 'Made with carefully selected almonds: sweet, smooth and delicate. Enjoy it neat, on the rocks or in cocktails.',
    },
    presentation: BOTTLE_1L,
    sizeMl: 1000,
    abv: 15,
    priceRetail: null,
    images: [
      img('licor-de-almendra', 'almendra', {
        es: 'Botella de 1 L de Licor de Almendra El Gran Santillán junto a almendras',
        en: '1 L bottle of El Gran Santillán Almond Liqueur next to almonds',
      }),
    ],
  },
];

// ─── Cremas al licor, 10% Alc. Vol. (from the bottle labels) ─────────────────────────────────
// TODO(owner): prices. The retail list has "Crema $200" but doesn't say which cremas or what size,
// so it isn't applied here.

const cremas: Product[] = [
  {
    id: 'crema-mazapan-750',
    slug: 'crema-de-mazapan',
    line: 'cremas',
    legalCategory: 'crema',
    name: { es: 'Crema de Mazapán', en: 'Mazapán Cream Liqueur' },
    // TODO(owner): description from the client (no ad copy for the cremas).
    description: {
      es: 'Crema al licor con el sabor del mazapán mexicano: suave, cremosa y dulce. Sírvela bien fría.',
      en: 'Cream liqueur with the flavor of Mexican mazapán candy: smooth, creamy and sweet. Serve it well chilled.',
    },
    presentation: BOTTLE_750,
    sizeMl: 750,
    abv: 10,
    priceRetail: null,
    images: [
      img('crema-de-mazapan', 'mazapan-1', {
        es: 'Botella de Crema al Licor de Mazapán El Gran Santillán con mazapanes y cacahuates',
        en: 'Bottle of El Gran Santillán Mazapán Cream Liqueur with mazapán candies and peanuts',
      }),
      img('crema-de-mazapan', 'mazapan-2', {
        es: 'Crema al Licor de Mazapán El Gran Santillán, 750 ml, en una calle del pueblo de Tequila',
        en: 'El Gran Santillán Mazapán Cream Liqueur, 750 ml, on a street in the town of Tequila',
      }),
    ],
  },
  {
    id: 'crema-chocolate-750',
    slug: 'crema-de-chocolate',
    line: 'cremas',
    legalCategory: 'crema',
    name: { es: 'Crema de Chocolate', en: 'Chocolate Cream Liqueur' },
    // TODO(owner): description from the client (no ad copy for the cremas).
    description: {
      es: 'Crema de chocolate al licor, hecha en Tequila, Jalisco. Tersa y golosa; sírvela fría o con hielo.',
      en: 'Chocolate cream liqueur made in Tequila, Jalisco. Silky and indulgent; serve it chilled or over ice.',
    },
    presentation: BOTTLE_750,
    sizeMl: 750,
    abv: 10,
    priceRetail: null,
    images: [
      img('crema-de-chocolate', 'chocolate', {
        es: 'Botella de 750 ml de Crema de Chocolate al Licor El Gran Santillán con chocolate y un vaso con hielo',
        en: '750 ml bottle of El Gran Santillán Chocolate Cream Liqueur with chocolate and a glass over ice',
      }),
    ],
  },
  {
    id: 'crema-pistache-375',
    slug: 'crema-de-pistache',
    line: 'cremas',
    legalCategory: 'crema',
    name: { es: 'Crema de Pistache', en: 'Pistachio Cream Liqueur' },
    // TODO(owner): description from the client (no ad copy for the cremas).
    description: {
      es: 'Crema de pistache al licor, hecha en Tequila, Jalisco: sedosa, delicada y diferente.',
      en: 'Pistachio cream liqueur made in Tequila, Jalisco: silky, delicate and different.',
    },
    presentation: { es: 'Botella 375 ml', en: '375 ml bottle' },
    sizeMl: 375,
    abv: 10,
    priceRetail: null,
    images: [
      img('crema-de-pistache', 'pistache', {
        es: 'Botella de 375 ml de Crema de Pistache al Licor El Gran Santillán sobre una barrica, con pistaches',
        en: '375 ml bottle of El Gran Santillán Pistachio Cream Liqueur on a barrel, with pistachios',
      }),
    ],
  },
];

// ─── Especiales ──────────────────────────────────────────────────────────────────────────────

const especiales: Product[] = [
  {
    id: 'miel-agave-750',
    slug: 'miel-de-agave',
    line: 'especiales',
    // TODO(owner): the label reads "10% Alc. Vol." and "100% Natural". Filed as licor until the client
    // says whether it contains alcohol.
    legalCategory: 'licor',
    name: { es: 'Miel de Agave', en: 'Agave Honey' },
    description: {
      es: 'Miel de Agave 100% natural de la casa El Gran Santillán, de color ámbar profundo.',
      en: 'El Gran Santillán’s 100% natural Agave Honey, deep amber in color.',
    },
    presentation: BOTTLE_750,
    sizeMl: 750,
    abv: 10,
    // TODO(owner): price.
    priceRetail: null,
    images: [
      img('miel-de-agave', 'miel', {
        es: 'Botella de 750 ml de Miel de Agave 100% Natural El Gran Santillán junto a una barrica y una penca de agave',
        en: '750 ml bottle of El Gran Santillán 100% Natural Agave Honey next to a barrel and an agave plant',
      }),
    ],
  },
  {
    id: 'kit-miniaturas',
    slug: 'kit-coleccion-miniatura',
    line: 'especiales',
    legalCategory: 'surtido',
    name: { es: 'Kit de colección miniatura', en: 'Miniature collection set' },
    description: {
      es: 'Cinco miniaturas en caja de regalo: destilados de agave Blanco, Reposado y Extra Añejo, y cremas al licor de Chocolate y Mazapán.',
      en: 'Five miniatures in a gift box: Blanco, Reposado and Extra Añejo agave spirits, plus Chocolate and Mazapán cream liqueurs.',
    },
    presentation: { es: 'Caja con 5 miniaturas', en: 'Gift box, 5 miniatures' },
    // TODO(owner): size of each miniature. 0 = unknown.
    sizeMl: 0,
    // TODO(owner): price.
    priceRetail: null,
    images: [
      img('kit-coleccion-miniatura', 'kit', {
        es: 'Caja de regalo rosa con cinco miniaturas El Gran Santillán: Reposado, Crema de Chocolate, Blanco, Crema de Mazapán y Extra Añejo',
        en: 'Pink gift box with five El Gran Santillán miniatures: Reposado, Chocolate cream, Blanco, Mazapán cream and Extra Añejo',
      }),
    ],
  },
];

// ─── Hidden: placeholder-era products that aren't in the client's new material ───────────────
// TODO(owner): confirm whether these exist. Hidden (not listed, not orderable, their pages 404) but kept
// so any order that references them still shows a name.

const oldPhoto = (name: Localized): ProductImage[] => [placeholder(name)];
const hidden: Product[] = [
  {
    id: 'blanco-750',
    slug: 'blanco-cristal-750',
    line: 'destilados',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Blanco Cristal', en: 'Blanco Crystal' },
    description: {
      es: 'Nuestro blanco en botella de cristal grabada.',
      en: 'Our blanco in an engraved crystal bottle.',
    },
    presentation: CRYSTAL_750,
    sizeMl: 750,
    priceRetail: mxn(450),
    wholesale: { unitPrice: mxn(380), minQty: 12 },
    hidden: true,
    images: oldPhoto({ es: 'Blanco Cristal', en: 'Blanco Crystal' }),
  },
  {
    id: 'licor-mandarina-750',
    slug: 'licor-de-mandarina',
    line: 'licores',
    legalCategory: 'licor',
    name: { es: 'Licor de Mandarina', en: 'Mandarin Liqueur' },
    description: {
      es: 'Licor con mandarina natural. Dulce y cítrico.',
      en: 'Liqueur with real mandarin. Sweet and citrusy.',
    },
    presentation: BOTTLE_750,
    sizeMl: 750,
    priceRetail: mxn(320),
    wholesale: { unitPrice: mxn(270), minQty: 12 },
    hidden: true,
    images: oldPhoto({ es: 'Licor de Mandarina', en: 'Mandarin Liqueur' }),
  },
  {
    id: 'crema-taro-1l',
    slug: 'crema-de-taro',
    line: 'cremas',
    legalCategory: 'crema',
    name: { es: 'Crema de Taro', en: 'Taro Cream Liqueur' },
    description: {
      es: 'Crema de licor con taro: suave, cremosa y diferente.',
      en: 'Cream liqueur with taro: smooth, creamy and different.',
    },
    presentation: BOTTLE_1L,
    sizeMl: 1000,
    priceRetail: mxn(300),
    wholesale: { unitPrice: mxn(250), minQty: 12 },
    hidden: true,
    images: oldPhoto({ es: 'Crema de Taro', en: 'Taro Cream Liqueur' }),
  },
  {
    id: 'barrica-1l',
    slug: 'barrica-grabada-1l',
    line: 'barricas',
    legalCategory: 'destilado_de_agave',
    name: { es: 'Barrica Grabada', en: 'Engraved Barrel' },
    description: {
      es: 'Barrica de roble de 1 L grabada a mano, llena con el destilado que elijas.',
      en: 'A hand-engraved 1 L oak barrel, filled with the spirit of your choice.',
    },
    presentation: { es: 'Barrica 1 L', en: '1 L barrel' },
    sizeMl: 1000,
    priceRetail: mxn(850),
    wholesale: { unitPrice: mxn(750), minQty: 6 },
    hidden: true,
    images: oldPhoto({ es: 'Barrica Grabada', en: 'Engraved Barrel' }),
  },
];

const all: Product[] = [...destiladosBotella, ...garrafas, ...licores, ...cremas, ...especiales, ...hidden];
const visible = all.filter((p) => !p.hidden);

/** Products shown on the site. */
export function getProducts(): Product[] {
  return visible;
}

/** Any product, hidden ones included, so stored orders always resolve. */
export function getProductById(id: string): Product | undefined {
  return all.find((p) => p.id === id);
}

/** Visible products only: a hidden product has no page. */
export function getProductBySlug(slug: string): Product | undefined {
  return visible.find((p) => p.slug === slug);
}
