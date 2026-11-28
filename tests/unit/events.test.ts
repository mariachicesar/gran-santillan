// @vitest-environment jsdom
import { CONSENT_COOKIE, hasMarketingConsent, track } from '@/lib/analytics/events';

type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };

beforeEach(() => {
  document.cookie = `${CONSENT_COOKIE}=; Max-Age=0; Path=/`;
  (window as W).gtag = vi.fn();
  (window as W).fbq = vi.fn();
});

test('without consent nothing goes to GA4 or the Pixel', () => {
  expect(hasMarketingConsent()).toBe(false);
  track('order_submitted', { number: 'GS-1001' });
  expect((window as W).gtag).not.toHaveBeenCalled();
  expect((window as W).fbq).not.toHaveBeenCalled();
});

test('with "essential" consent nothing goes to GA4', () => {
  document.cookie = `${CONSENT_COOKIE}=essential; Path=/`;
  track('order_submitted');
  expect((window as W).gtag).not.toHaveBeenCalled();
});

test('with full consent events reach GA4 and the Pixel', () => {
  document.cookie = `${CONSENT_COOKIE}=all; Path=/`;
  track('order_submitted', { number: 'GS-1001' });
  expect((window as W).gtag).toHaveBeenCalledWith('event', 'order_submitted', { number: 'GS-1001' });
  expect((window as W).fbq).toHaveBeenCalledWith('trackCustom', 'order_submitted', { number: 'GS-1001' });
});

test('track never throws when GA is missing', () => {
  document.cookie = `${CONSENT_COOKIE}=all; Path=/`;
  delete (window as W).gtag;
  delete (window as W).fbq;
  expect(() => track('whatsapp_click')).not.toThrow();
});
