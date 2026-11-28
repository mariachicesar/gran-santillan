'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

export function LocaleToggle({ className = '' }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('nav');
  const other = locale === 'es' ? 'en' : 'es';
  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      className={`text-oro hover:text-crema transition-colors ${className}`}
    >
      {t('switchLocale')}
    </Link>
  );
}
