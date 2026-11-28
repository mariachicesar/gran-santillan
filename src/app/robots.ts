import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/es/pedido', '/en/pedido'] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
