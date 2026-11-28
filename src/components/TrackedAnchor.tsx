'use client';

import type { AnchorHTMLAttributes } from 'react';
import { track, type AnalyticsEvent } from '@/lib/analytics/events';

/** An external link (e.g. WhatsApp) that records an analytics event on click. */
export function TrackedAnchor({
  event,
  eventProps,
  onClick,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { event: AnalyticsEvent; eventProps?: Record<string, string | number> }) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        track(event, eventProps);
        onClick?.(e);
      }}
    />
  );
}
