import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import type { Product } from '@/lib/catalog/types';
import { formatMXN } from '@/lib/money';

/** Public price copy. Never shows the distributor tier. */
export async function ProductPrice({ product: p, locale, large = false }: { product: Product; locale: Locale; large?: boolean }) {
  const t = await getTranslations('products');
  const main = large ? 'text-2xl' : 'text-lg';
  const sub = large ? 'mt-1 text-sm text-agave brightness-150' : 'text-xs text-crema/60';

  if (p.priceRetail !== null) {
    return (
      <>
        <p data-testid="price-retail" className={main}>
          {large ? <span className="mr-2 text-sm text-crema/60">{t('retail')}</span> : null}
          {formatMXN(p.priceRetail, locale)}
        </p>
        {p.wholesale ? (
          <p data-testid="price-wholesale" className={sub}>
            {t('wholesaleFrom', { qty: p.wholesale.minQty, price: formatMXN(p.wholesale.unitPrice, locale) })}
          </p>
        ) : null}
      </>
    );
  }
  if (p.wholesale) {
    return (
      <p data-testid="price-wholesale" className={main}>
        {t('caseOnly', { qty: p.wholesale.minQty, price: formatMXN(p.wholesale.unitPrice, locale) })}
      </p>
    );
  }
  return (
    <p data-testid="price-tbd" className={`${main} text-crema/70`}>
      {t('priceTbd')}
    </p>
  );
}
