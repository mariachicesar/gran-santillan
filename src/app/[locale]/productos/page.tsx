import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { getProducts } from '@/lib/catalog/products';
import type { ProductLine } from '@/lib/catalog/types';
import { ProductCard } from '@/components/product/ProductCard';
import { pageMetadata } from '@/lib/page-meta';

const LINES: ProductLine[] = ['destilados', 'garrafas', 'licores', 'cremas', 'especiales'];

export async function generateMetadata({ params }: PageProps<'/[locale]/productos'>) {
  return pageMetadata((await params).locale, 'products', '/productos');
}

export default async function ProductsPage({ params }: PageProps<'/[locale]/productos'>) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations('products');
  const tc = await getTranslations('common');
  const products = getProducts();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14">
      <h1 className="font-display text-5xl">{t('title')}</h1>
      <p className="mt-3 max-w-2xl text-crema/75">{t('lead')}</p>
      {LINES.map((line) => {
        const items = products.filter((p) => p.line === line);
        if (!items.length) return null;
        return (
          <section key={line} className="mt-12">
            <h2 className="mb-6 border-b border-oro/25 pb-2 font-display text-3xl text-oro">{t(`line_${line}`)}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <ProductCard key={p.id} product={p} locale={locale} />
              ))}
            </div>
          </section>
        );
      })}
      <p className="mt-12 text-center text-xs font-semibold text-crema/60">{tc('legend')}</p>
    </main>
  );
}
