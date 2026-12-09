import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getProducts } from '@/lib/catalog/products';
import { ProductCard } from '@/components/product/ProductCard';
import { PhotoSlot } from '@/components/PhotoSlot';
import { FACEBOOK_URL } from '@/components/layout/Footer';
import { JsonLd } from '@/components/JsonLd';
import { localBusinessJsonLd, organizationJsonLd } from '@/lib/seo/jsonld';
import { localeAlternates } from '@/lib/page-meta';

export async function generateMetadata({ params }: PageProps<'/[locale]'>) {
  return { alternates: localeAlternates((await params).locale, '') };
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const tc = await getTranslations('common');
  const tp = await getTranslations('story');
  const featured = getProducts().filter((p) => ['reposado-750', 'anejo-cristalino-oro-750', 'crema-mazapan-750'].includes(p.id));

  return (
    <main className="flex-1">
      <JsonLd data={localBusinessJsonLd()} />
      <JsonLd data={organizationJsonLd()} />
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-oro/20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div className="flex flex-col gap-5">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-oro">{t('eyebrow')}</p>
            <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl">
              {t('taglineLead')} <em className="text-oro">{t('taglineAccent')}</em>
            </h1>
            <p className="max-w-md text-lg text-crema/80">{t('intro')}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link href="/pedido" className="rounded bg-oro px-6 py-3 font-semibold text-noche hover:bg-crema">
                {tc('orderCta')}
              </Link>
              <Link
                href="/distribuidores"
                className="rounded border border-oro px-6 py-3 font-semibold text-oro hover:bg-oro/10"
              >
                {tc('distributeCta')}
              </Link>
            </div>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-lg border border-oro/30 shadow-2xl shadow-black/60">
            <Image
              src="/brand/banner.jpeg"
              alt="El Gran Santillán"
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Family + mariachi */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
        <PhotoSlot label={tp('photoBrothers')} className="aspect-[4/3]" />
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-4xl">{t('storyTitle')}</h2>
          <p className="text-crema/80">{t('storyBody')}</p>
          <Link href="/historia" className="text-oro underline-offset-4 hover:underline">
            {t('storyCta')} →
          </Link>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl">{t('featuredTitle')}</h2>
          <Link href="/productos" className="text-sm font-semibold text-oro hover:underline">
            {t('featuredCta')} →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} />
          ))}
        </div>
      </section>

      {/* Fiestas — warmer band for party buyers */}
      <section className="relative border-y-4 border-dashed border-cempasuchil/60 bg-gradient-to-br from-[#3a1d0e] via-[#2a160b] to-noche">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cempasuchil">{t('partyEyebrow')}</p>
          <h2 className="font-display text-4xl sm:text-5xl">{t('partyTitle')}</h2>
          <p className="max-w-2xl text-crema/85">{t('partyBody')}</p>
          <Link href="/fiestas" className="mt-2 rounded bg-cempasuchil px-6 py-3 font-semibold text-noche hover:bg-crema">
            {t('partyCta')}
          </Link>
        </div>
      </section>

      {/* Wholesale + distributors */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 md:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-lg border border-oro/30 p-8">
          <h2 className="font-display text-3xl">{t('wholesaleTitle')}</h2>
          <p className="text-crema/80">{t('wholesaleBody')}</p>
          <Link href="/mayoreo" className="mt-auto pt-4 font-semibold text-oro hover:underline">
            {t('wholesaleCta')} →
          </Link>
        </div>
        <div className="flex flex-col gap-3 rounded-lg border border-oro/30 bg-azul-gs/30 p-8">
          <h2 className="font-display text-3xl">{t('distributorTitle')}</h2>
          <p className="text-crema/80">{t('distributorBody')}</p>
          <Link href="/distribuidores" className="mt-auto pt-4 font-semibold text-oro hover:underline">
            {tc('distributeCta')} →
          </Link>
        </div>
      </section>

      {/* Shipping + social */}
      <section className="border-t border-oro/20 bg-black/30">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl">{t('shippingTitle')}</h2>
            <p className="mt-3 text-crema/75">{t('shippingBody')}</p>
          </div>
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block overflow-hidden rounded-lg border border-oro/30"
          >
            <div className="relative aspect-[8/3]">
              <Image src="/brand/banner2.jpeg" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover opacity-70 transition-opacity group-hover:opacity-90" />
            </div>
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-noche/90 to-transparent p-5">
              <span className="font-display text-2xl">{t('socialTitle')} →</span>
              <span className="text-sm text-crema/75">{t('socialBody')}</span>
            </div>
          </a>
        </div>
      </section>
    </main>
  );
}
