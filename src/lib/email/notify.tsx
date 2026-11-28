import { getProductById } from '@/lib/catalog/products';
import { formatMXN } from '@/lib/money';
import { whatsappUrl } from '@/lib/whatsapp';
import type { EmailTransport } from './transport';
import { BrandEmail, type BrandEmailProps, type EmailRow } from './templates/BrandEmail';

export type NotifyOrder = {
  number: string;
  token: string;
  locale: 'es' | 'en';
  customerName: string;
  phone: string;
  email: string | null;
  city: string;
  state: string;
  estimateSubtotal: number;
  shippingCentavos: number | null;
  totalCentavos: number | null;
  carrier: string | null;
  trackingNumber: string | null;
  items: { productId: string; qty: number; unitPrice: number; lineTotal: number }[];
};

export type NotifyLead = {
  kind: 'distribuidor' | 'mayoreo';
  name: string;
  businessName: string | null;
  phone: string;
  email: string | null;
  city: string;
  state: string;
  channels: string | null;
  monthlyVolume: string | null;
  message: string | null;
};

export type BankDetails = { bankName: string; clabe: string; beneficiary: string };

export function getBankDetails(): BankDetails {
  return {
    bankName: process.env.BANK_NAME ?? '',
    clabe: process.env.BANK_CLABE ?? '',
    beneficiary: process.env.BANK_BENEFICIARY ?? '',
  };
}

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const ownerEmails = () =>
  (process.env.OWNER_NOTIFY_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
export const statusUrl = (o: Pick<NotifyOrder, 'locale' | 'token'>) => `${siteUrl()}/${o.locale}/pedido/${o.token}`;

const T = {
  es: {
    footer: 'El Gran Santillán · Morelos #52, Tequila, Jalisco · WhatsApp +52 374 102 3424',
    view: 'Ver mi pedido',
    whatsapp: 'Escríbenos por WhatsApp',
    receivedSubject: (n: string) => `Recibimos tu pedido ${n}`,
    receivedTitle: '¡Gracias por tu pedido!',
    receivedBody: (n: string) =>
      `Recibimos tu pedido ${n}. En breve te enviamos la cotización final con el costo de envío por WhatsApp y por este medio.`,
    estimate: 'Total estimado (sin envío)',
    quoteSubject: (n: string) => `Tu cotización ${n} está lista`,
    quoteTitle: 'Tu cotización está lista',
    quoteBody:
      'Para confirmar tu pedido, haz una transferencia SPEI por el total y sube tu comprobante en la página de tu pedido. Usa el número de pedido como referencia.',
    shipping: 'Envío',
    total: 'Total a pagar',
    bank: 'Banco',
    clabe: 'CLABE',
    beneficiary: 'Beneficiario',
    reference: 'Referencia',
    uploadCta: 'Subir comprobante',
    paidSubject: (n: string) => `Pago confirmado: pedido ${n}`,
    paidTitle: 'Pago confirmado',
    paidBody: 'Confirmamos tu pago. Estamos preparando tu pedido y te avisaremos cuando salga.',
    shippedSubject: (n: string) => `Tu pedido ${n} va en camino`,
    shippedTitle: 'Tu pedido va en camino',
    shippedBody: 'Tu pedido salió de Tequila, Jalisco. Puedes rastrearlo con estos datos:',
    carrier: 'Paquetería',
    tracking: 'Guía',
  },
  en: {
    footer: 'El Gran Santillán · Morelos #52, Tequila, Jalisco · WhatsApp +52 374 102 3424',
    view: 'View my order',
    whatsapp: 'Message us on WhatsApp',
    receivedSubject: (n: string) => `We received your order ${n}`,
    receivedTitle: 'Thank you for your order!',
    receivedBody: (n: string) =>
      `We received order ${n}. We'll send your final quote including shipping shortly, on WhatsApp and by email.`,
    estimate: 'Estimated total (before shipping)',
    quoteSubject: (n: string) => `Your quote for ${n} is ready`,
    quoteTitle: 'Your quote is ready',
    quoteBody:
      'To confirm your order, send a SPEI bank transfer for the total and upload your receipt on your order page. Use your order number as the reference.',
    shipping: 'Shipping',
    total: 'Total to pay',
    bank: 'Bank',
    clabe: 'CLABE',
    beneficiary: 'Beneficiary',
    reference: 'Reference',
    uploadCta: 'Upload receipt',
    paidSubject: (n: string) => `Payment confirmed: order ${n}`,
    paidTitle: 'Payment confirmed',
    paidBody: "We've confirmed your payment. We're preparing your order and will let you know when it ships.",
    shippedSubject: (n: string) => `Your order ${n} is on its way`,
    shippedTitle: 'Your order is on its way',
    shippedBody: 'Your order has left Tequila, Jalisco. Track it with these details:',
    carrier: 'Carrier',
    tracking: 'Tracking number',
  },
};

function itemRows(o: NotifyOrder): EmailRow[] {
  return o.items.map((i) => {
    const p = getProductById(i.productId);
    const name = p ? `${p.name[o.locale]} (${p.presentation[o.locale]})` : i.productId;
    return { label: `${i.qty} × ${name}`, value: formatMXN(i.lineTotal, o.locale) };
  });
}

export function notify(transport: EmailTransport) {
  async function send(to: string[], subject: string, props: BrandEmailProps) {
    if (!to.length) return;
    try {
      await transport.send({ to, subject, react: <BrandEmail {...props} /> });
    } catch (err) {
      // Email must never break an order flow; the admin list is the source of truth.
      console.error('[email] failed to send', subject, err);
    }
  }

  async function toCustomer(o: NotifyOrder, subject: string, props: Omit<BrandEmailProps, 'lang' | 'footer'>) {
    if (!o.email) return;
    await send([o.email], subject, { ...props, lang: o.locale, footer: T[o.locale].footer });
  }

  const wa = (o: NotifyOrder) => ({ label: T[o.locale].whatsapp, href: whatsappUrl(o.number) });

  return {
    async orderReceived(o: NotifyOrder) {
      const t = T[o.locale];
      await toCustomer(o, t.receivedSubject(o.number), {
        preview: t.receivedSubject(o.number),
        title: t.receivedTitle,
        paragraphs: [t.receivedBody(o.number)],
        items: itemRows(o),
        rows: [{ label: t.estimate, value: formatMXN(o.estimateSubtotal, o.locale) }],
        cta: { label: t.view, href: statusUrl(o) },
        secondary: wa(o),
      });
    },

    async quoteReady(o: NotifyOrder, bank: BankDetails) {
      const t = T[o.locale];
      await toCustomer(o, t.quoteSubject(o.number), {
        preview: t.quoteSubject(o.number),
        title: t.quoteTitle,
        paragraphs: [t.quoteBody],
        items: [...itemRows(o), { label: t.shipping, value: formatMXN(o.shippingCentavos ?? 0, o.locale) }],
        rows: [
          { label: t.total, value: formatMXN(o.totalCentavos ?? 0, o.locale) },
          { label: t.bank, value: bank.bankName },
          { label: t.clabe, value: bank.clabe },
          { label: t.beneficiary, value: bank.beneficiary },
          { label: t.reference, value: o.number },
        ],
        cta: { label: t.uploadCta, href: statusUrl(o) },
        secondary: wa(o),
      });
    },

    async orderPaid(o: NotifyOrder) {
      const t = T[o.locale];
      await toCustomer(o, t.paidSubject(o.number), {
        preview: t.paidSubject(o.number),
        title: t.paidTitle,
        paragraphs: [t.paidBody],
        cta: { label: t.view, href: statusUrl(o) },
      });
    },

    async orderShipped(o: NotifyOrder) {
      const t = T[o.locale];
      await toCustomer(o, t.shippedSubject(o.number), {
        preview: t.shippedSubject(o.number),
        title: t.shippedTitle,
        paragraphs: [t.shippedBody],
        rows: [
          { label: t.carrier, value: o.carrier ?? '' },
          { label: t.tracking, value: o.trackingNumber ?? '' },
        ],
        cta: { label: t.view, href: statusUrl(o) },
        secondary: wa(o),
      });
    },

    async newOrderOwner(o: NotifyOrder) {
      await send(ownerEmails(), `Nuevo pedido ${o.number}`, {
        lang: 'es',
        footer: 'Notificación automática del sitio web.',
        preview: `${o.customerName} · ${o.city}, ${o.state}`,
        title: `Nuevo pedido ${o.number}`,
        paragraphs: [`${o.customerName} hizo un pedido desde ${o.city}, ${o.state}.`],
        items: itemRows({ ...o, locale: 'es' }),
        rows: [
          { label: 'Estimado', value: formatMXN(o.estimateSubtotal, 'es') },
          { label: 'WhatsApp', value: o.phone },
          { label: 'Correo', value: o.email ?? '—' },
        ],
        cta: { label: 'Abrir en el admin', href: `${siteUrl()}/admin` },
        secondary: { label: `WhatsApp a ${o.customerName}`, href: whatsappUrl(`Hola ${o.customerName}, sobre tu pedido ${o.number}`, o.phone) },
      });
    },

    async receiptReceivedOwner(o: NotifyOrder) {
      await send(ownerEmails(), `Comprobante recibido ${o.number}`, {
        lang: 'es',
        footer: 'Notificación automática del sitio web.',
        preview: `${o.customerName} subió su comprobante`,
        title: `Comprobante recibido: ${o.number}`,
        paragraphs: [`${o.customerName} subió su comprobante de pago. Verifica el depósito en tu banco y marca el pedido como pagado.`],
        rows: [{ label: 'Total cotizado', value: formatMXN(o.totalCentavos ?? 0, 'es') }],
        cta: { label: 'Abrir en el admin', href: `${siteUrl()}/admin` },
      });
    },

    async newLeadOwner(l: NotifyLead) {
      const who = l.businessName || l.name;
      const label = l.kind === 'distribuidor' ? 'distribuidor' : 'cliente de mayoreo';
      await send(ownerEmails(), `Nuevo ${label}: ${who} (${l.city})`, {
        lang: 'es',
        footer: 'Notificación automática del sitio web.',
        preview: `${who} · ${l.city}, ${l.state}`,
        title: `Nuevo ${label}`,
        paragraphs: l.message ? [l.message] : [],
        rows: [
          { label: 'Nombre', value: l.name },
          { label: 'Negocio', value: l.businessName ?? '—' },
          { label: 'Ciudad', value: `${l.city}, ${l.state}` },
          { label: 'WhatsApp', value: l.phone },
          { label: 'Correo', value: l.email ?? '—' },
          { label: 'Canales', value: l.channels ?? '—' },
          { label: 'Volumen mensual', value: l.monthlyVolume ?? '—' },
        ],
        cta: { label: `WhatsApp a ${l.name}`, href: whatsappUrl(`Hola ${l.name}, te escribimos de El Gran Santillán`, l.phone) },
      });
    },
  };
}
