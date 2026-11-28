'use client';

import { useTranslations } from 'next-intl';
import { whatsappUrl } from '@/lib/whatsapp';

export default function LocaleError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('errorPage');
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="font-display text-4xl">{t('title')}</h1>
      <p className="text-crema/75">{t('body')}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="rounded bg-oro px-6 py-3 font-semibold text-noche">
          {t('retry')}
        </button>
        <a href={whatsappUrl('Hola')} className="rounded border border-oro px-6 py-3 text-oro">
          WhatsApp
        </a>
      </div>
    </main>
  );
}
