import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <main data-testid="not-found" className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="font-display text-4xl">{t('title')}</h1>
      <p className="text-crema/75">{t('body')}</p>
      <Link href="/productos" className="mt-2 rounded bg-oro px-6 py-3 font-semibold text-noche hover:bg-crema">
        {t('cta')}
      </Link>
    </main>
  );
}
