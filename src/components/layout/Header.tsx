import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from '@/components/brand/Logo';
import { Wordmark } from '@/components/brand/Wordmark';
import { LocaleToggle } from './LocaleToggle';
import { CartCount } from '@/components/order/CartCount';

export const NAV = [
  { href: '/historia', key: 'story' },
  { href: '/productos', key: 'products' },
  { href: '/fiestas', key: 'parties' },
  { href: '/mayoreo', key: 'wholesale' },
  { href: '/distribuidores', key: 'distributors' },
  { href: '/contacto', key: 'contact' },
] as const;

export async function Header() {
  const t = await getTranslations('nav');
  const tc = await getTranslations('common');
  return (
    <header className="sticky top-0 z-40 border-b border-oro/25 bg-noche/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <Logo size={40} />
          <Wordmark className="text-sm sm:text-base" />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-6 text-xs font-semibold uppercase tracking-widest lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-crema/85 hover:text-oro transition-colors">
              {t(n.key)}
            </Link>
          ))}
          <LocaleToggle />
          <Link href="/pedido" className="rounded bg-oro px-4 py-2 text-noche hover:bg-crema transition-colors">
            {tc('orderCta')}
            <CartCount />
          </Link>
        </nav>

        <details className="group relative lg:hidden">
          <summary className="cursor-pointer list-none rounded border border-oro/40 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-oro">
            {t('menu')}
          </summary>
          <nav
            aria-label="Móvil"
            className="absolute right-0 mt-2 flex w-56 flex-col gap-1 rounded border border-oro/30 bg-noche p-3 text-sm shadow-xl"
          >
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="rounded px-2 py-2 hover:bg-oro/10">
                {t(n.key)}
              </Link>
            ))}
            <Link href="/pedido" className="mt-1 rounded bg-oro px-2 py-2 text-center font-semibold text-noche">
              {tc('orderCta')}
              <CartCount />
            </Link>
            <LocaleToggle className="px-2 py-2" />
          </nav>
        </details>
      </div>
    </header>
  );
}
