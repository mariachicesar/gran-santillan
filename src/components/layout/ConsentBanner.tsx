'use client';

import Script from 'next/script';
import { useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CONSENT_COOKIE } from '@/lib/analytics/events';

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const read = () => document.cookie.split('; ').find((c) => c.startsWith(`${CONSENT_COOKIE}=`))?.split('=')[1] ?? '';

function choose(value: 'all' | 'essential') {
  document.cookie = `${CONSENT_COOKIE}=${value}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax`;
  listeners.forEach((l) => l());
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

export function ConsentBanner() {
  const t = useTranslations('consent');
  // Server snapshot "pending" renders nothing, so static HTML never includes the banner or trackers.
  const consent = useSyncExternalStore(subscribe, read, () => 'pending');

  if (consent === 'pending') return null;
  if (consent === 'all') return <MarketingScripts />;
  if (consent === 'essential') return null;

  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-oro/40 bg-noche/95 p-4 shadow-2xl backdrop-blur sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-md sm:rounded-lg sm:border"
    >
      <p className="text-sm text-crema/85">
        {t('body')}{' '}
        <Link href="/privacidad" className="text-oro underline">
          {t('more')}
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => choose('all')} className="rounded bg-oro px-4 py-2 text-sm font-semibold text-noche">
          {t('accept')}
        </button>
        <button type="button" onClick={() => choose('essential')} className="rounded border border-oro/50 px-4 py-2 text-sm text-oro">
          {t('essential')}
        </button>
      </div>
    </section>
  );
}

function MarketingScripts() {
  return (
    <>
      {GA_ID ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      ) : null}
      {PIXEL_ID ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL_ID}');fbq('track','PageView');`}
        </Script>
      ) : null}
    </>
  );
}
