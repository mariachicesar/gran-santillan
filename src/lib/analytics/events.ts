// Analytics event names. Task 12 wires delivery (Vercel Analytics, GA4/Pixel with consent).
export type AnalyticsEvent =
  | 'age_gate_pass'
  | 'party_calc_used'
  | 'order_started'
  | 'order_submitted'
  | 'whatsapp_click'
  | 'lead_submitted'
  | 'receipt_uploaded'
  | 'locale_switch';

export function track(event: AnalyticsEvent, props?: Record<string, string | number>): void {
  void event;
  void props;
}
