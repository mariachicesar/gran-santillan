import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getProductBySlug, getProducts } from '@/lib/catalog/products';
import { formatMXN } from '@/lib/money';
import { whatsappUrl } from '@/lib/whatsapp';
import { AddToOrderButton } from '@/components/product/AddToOrderButton';
import { JsonLd } from '@/components/JsonLd';
import { TrackedAnchor } from '@/components/TrackedAnchor';
import { productJsonLd } from '@/lib/seo/jsonld';
import { localeAlternates } from '@/lib/page-meta';

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/[locale]/productos/[slug]'>) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const p = getProductBySlug(slug);
  if (!p) return {};
  return {
    title: `${p.name[locale]} · ${p.presentation[locale]} · El Gran Santillán`,
    description: p.description[locale],
    alternates: localeAlternates(locale, `/productos/${p.slug}`),
    openGraph: { images: p.images.map((url) => ({ url })) },
  };
}

export default async function ProductPage({ params }: PageProps<'/[locale]/productos/[slug]'>) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  setRequestLocale(locale);
  const p = getProductBySlug(slug);
  if (!p) notFound();
  const t = await getTranslations('products');
  const tc = await getTranslations('common');

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
      <JsonLd data={productJsonLd(p, locale)} />
      <Link href="/productos" className="text-sm text-oro hover:underline">
        ← {t('back')}
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg border border-oro/30">
          <Image src={p.images[0]} alt={p.name[locale]} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-oro">
            {t(`cat_${p.legalCategory}`)} · {p.presentation[locale]}
          </p>
          <h1 data-testid="product-name" className="font-display text-5xl">
            {p.name[locale]}
          </h1>
          <p className="text-lg text-crema/80">{p.description[locale]}</p>
          <div className="mt-2 rounded-lg border border-oro/25 bg-black/30 p-5">
            <p data-testid="price-retail" className="text-2xl">
              <span className="mr-2 text-sm text-crema/60">{t('retail')}</span>
              {formatMXN(p.priceRetail, locale)}
            </p>
            <p data-testid="price-wholesale" className="mt-1 text-sm text-agave brightness-150">
              {t('wholesaleFrom', { qty: p.wholesaleMinQty, price: formatMXN(p.priceWholesale, locale) })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <AddToOrderButton productId={p.id} />
            <TrackedAnchor
              event="whatsapp_click"
              eventProps={{ where: 'product', productId: p.id }}
              href={whatsappUrl(`${t('askWhatsapp')}: ${p.name[locale]} (${p.presentation[locale]})`)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-oro hover:underline"
            >
              {t('askWhatsapp')}
            </TrackedAnchor>
          </div>
          <p className="mt-4 text-xs font-semibold text-crema/60">{tc('legend')}</p>
        </div>
      </div>
    </main>
  );
}
