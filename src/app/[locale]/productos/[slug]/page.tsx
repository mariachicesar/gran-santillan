import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getProductBySlug, getProducts } from '@/lib/catalog/products';
import { minOrderQty } from '@/lib/pricing';
import { whatsappUrl } from '@/lib/whatsapp';
import { AddToOrderButton } from '@/components/product/AddToOrderButton';
import { ProductPrice } from '@/components/product/ProductPrice';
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
    openGraph: { images: p.images.map((i) => ({ url: i.src, alt: i.alt[locale] })) },
  };
}

export default async function ProductPage({ params }: PageProps<'/[locale]/productos/[slug]'>) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  setRequestLocale(locale);
  const p = getProductBySlug(slug);
  if (!p) notFound();
  const t = await getTranslations('products');
  const tc = await getTranslations('common');
  const [main, ...more] = p.images;
  const minQty = minOrderQty(p);
  const fit = (i: typeof main) => (i.fit === 'cover' ? 'object-cover' : 'object-contain');
  const waText = `${t('askWhatsapp')}: ${p.name[locale]} (${p.presentation[locale]})`;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
      <JsonLd data={productJsonLd(p, locale)} />
      <Link href="/productos" className="text-sm text-oro hover:underline">
        ← {t('back')}
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-oro/30 bg-black/40">
            <Image src={main.src} alt={main.alt[locale]} fill priority sizes="(min-width: 768px) 50vw, 100vw" className={fit(main)} />
          </div>
          {more.length ? (
            <div className="grid grid-cols-3 gap-3">
              {more.map((i) => (
                <div key={i.src} className="relative aspect-[4/5] overflow-hidden rounded border border-oro/20 bg-black/40">
                  <Image src={i.src} alt={i.alt[locale]} fill sizes="(min-width: 768px) 16vw, 33vw" className={fit(i)} />
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-oro">
            {t(`cat_${p.legalCategory}`)} · {p.presentation[locale]}
            {p.abv ? ` · ${t('abv', { abv: p.abv })}` : null}
          </p>
          <h1 data-testid="product-name" className="font-display text-5xl">
            {p.name[locale]}
          </h1>
          <p className="text-lg text-crema/80">{p.description[locale]}</p>
          <div className="mt-2 rounded-lg border border-oro/25 bg-black/30 p-5">
            <ProductPrice product={p} locale={locale} large />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {minQty !== null ? (
              <AddToOrderButton productId={p.id} minQty={minQty} />
            ) : (
              <TrackedAnchor
                event="whatsapp_click"
                eventProps={{ where: 'product_price', productId: p.id }}
                href={whatsappUrl(`${t('askPrice')}: ${p.name[locale]} (${p.presentation[locale]})`)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded bg-oro px-6 py-3 font-semibold text-noche hover:bg-crema"
              >
                {t('askPrice')}
              </TrackedAnchor>
            )}
            <TrackedAnchor
              event="whatsapp_click"
              eventProps={{ where: 'product', productId: p.id }}
              href={whatsappUrl(waText)}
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
