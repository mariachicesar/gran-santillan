'use client';

import { Suspense } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { track } from '@/lib/analytics/events';

/** Wrapped in Suspense: on dynamic routes the pathname is request data. Fallback links to the other locale's home. */
export function LocaleToggle({ className = '' }: { className?: string }) {
  return (
    <Suspense fallback={<Toggle className={className} pathname="/" />}>
      <CurrentPathToggle className={className} />
    </Suspense>
  );
}

function CurrentPathToggle({ className }: { className: string }) {
  return <Toggle className={className} pathname={usePathname()} />;
}

function Toggle({ className, pathname }: { className: string; pathname: string }) {
  const locale = useLocale();
  const t = useTranslations('nav');
  const other = locale === 'es' ? 'en' : 'es';
  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      onClick={() => track('locale_switch', { to: other })}
      className={`text-oro hover:text-crema transition-colors ${className}`}
    >
      {t('switchLocale')}
    </Link>
  );
}
