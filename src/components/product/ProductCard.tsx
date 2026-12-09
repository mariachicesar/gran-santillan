import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/lib/catalog/types';
import type { Locale } from '@/i18n/routing';
import { ProductPrice } from './ProductPrice';

export async function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const t = await getTranslations('products');
  const image = product.images[0];
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-oro/25 bg-black/30 transition-colors hover:border-oro/60">
      <Link href={`/productos/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-black/40">
        <Image
          src={image.src}
          alt={image.alt[locale]}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={`${image.fit === 'cover' ? 'object-cover' : 'object-contain'} transition-transform duration-500 group-hover:scale-105`}
        />
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-oro">
          {t(`cat_${product.legalCategory}`)} · {product.presentation[locale]}
        </p>
        <h3 data-testid="product-name" className="font-display text-2xl">
          {product.name[locale]}
        </h3>
        <div className="mt-auto pt-3">
          <ProductPrice product={product} locale={locale} />
        </div>
        <Link
          href={`/productos/${product.slug}`}
          className="mt-4 rounded border border-oro/50 px-4 py-2 text-center text-sm font-semibold text-oro hover:bg-oro hover:text-noche"
        >
          {t('view')}
        </Link>
      </div>
    </article>
  );
}
