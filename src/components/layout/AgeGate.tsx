'use client';

import { useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Logo } from '@/components/brand/Logo';
import { track } from '@/lib/analytics/events';

export const AGE_COOKIE = 'gs_age_ok';
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
const hasCookie = () => document.cookie.split('; ').includes(`${AGE_COOKIE}=1`);

export function AgeGate() {
  const t = useTranslations('ageGate');
  // Server snapshot says "ok" so static HTML never contains the gate; the client checks the cookie.
  const ok = useSyncExternalStore(subscribe, hasCookie, () => true);
  const [denied, setDenied] = useState(false);

  if (ok) return null;

  const accept = () => {
    document.cookie = `${AGE_COOKIE}=1; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax`;
    listeners.forEach((l) => l());
    track('age_gate_pass');
  };
  const deny = () => {
    document.documentElement.dataset.ageDenied = '1';
    setDenied(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-noche/95 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-gate-title"
        className="w-full max-w-md rounded-lg border border-oro/40 bg-noche p-8 text-center shadow-2xl"
      >
        <Logo size={88} className="mx-auto" />
        <h2 id="age-gate-title" className="mt-6 font-display text-3xl">
          {t('title')}
        </h2>
        {denied ? (
          <p className="mt-4 text-crema/80">{t('denied')}</p>
        ) : (
          <>
            <p className="mt-3 text-sm text-crema/75">{t('body')}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={accept}
                className="rounded bg-oro px-5 py-3 font-semibold text-noche hover:bg-crema"
              >
                {t('yes')}
              </button>
              <button
                type="button"
                onClick={deny}
                className="rounded border border-oro/50 px-5 py-3 text-oro hover:bg-oro/10"
              >
                {t('no')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
