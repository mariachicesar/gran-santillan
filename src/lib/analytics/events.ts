import { track as vercelTrack } from '@vercel/analytics';

export type AnalyticsEvent =
  | 'age_gate_pass'
  | 'party_calc_used'
  | 'order_started'
  | 'order_submitted'
  | 'whatsapp_click'
  | 'lead_submitted'
  | 'receipt_uploaded'
  | 'locale_switch';

export const CONSENT_COOKIE = 'gs_consent';

type Props = Record<string, string | number>;
type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };

export function hasMarketingConsent(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie.split('; ').includes(`${CONSENT_COOKIE}=all`);
}

/**
 * Vercel Analytics is cookieless and always on. GA4 and the Meta Pixel only
 * receive events after the visitor accepts all cookies.
 */
export function track(event: AnalyticsEvent, props?: Props): void {
  try {
    vercelTrack(event, props);
  } catch {
    /* analytics must never break the page */
  }
  if (!hasMarketingConsent()) return;
  const w = window as W;
  try {
    w.gtag?.('event', event, props);
    w.fbq?.('trackCustom', event, props);
  } catch {
    /* ignore */
  }
}
