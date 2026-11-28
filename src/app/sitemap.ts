import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/catalog/products';
import { siteUrl } from '@/lib/site';

const PAGES = ['', '/historia', '/productos', '/fiestas', '/mayoreo', '/distribuidores', '/contacto', '/privacidad', '/terminos'];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = [...PAGES, ...getProducts().map((p) => `/productos/${p.slug}`)];
  return paths.flatMap((path) =>
    (['es', 'en'] as const).map((locale) => ({
      url: `${base}/${locale}${path}`,
      changeFrequency: path.startsWith('/productos/') ? ('weekly' as const) : ('monthly' as const),
      priority: path === '' ? 1 : path.startsWith('/productos') ? 0.8 : 0.6,
      alternates: { languages: { es: `${base}/es${path}`, en: `${base}/en${path}` } },
    })),
  );
}
