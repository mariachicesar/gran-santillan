// TODO(owner): legal review; fill the contact email once the owners provide it.
import type { Locale } from '@/i18n/routing';

export type LegalSection = { heading: string; body: string[] };

const CONTACT_EMAIL = 'contacto@elgransantillan.com'; // placeholder

export const privacy: Record<Locale, LegalSection[]> = {
  es: [
    {
      heading: 'Responsable',
      body: [
        'El Gran Santillán, con domicilio en Morelos #52, Tequila, Jalisco, C.P. 46400, es responsable del tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP).',
      ],
    },
    {
      heading: 'Datos que recabamos',
      body: [
        'Nombre, número de WhatsApp, correo electrónico (opcional), ciudad, estado y código postal de entrega; en pedidos de negocio, nombre comercial, razón social y RFC (opcionales); comprobantes de pago que nos envías; y datos de navegación anónimos.',
        'No recabamos datos personales sensibles ni datos de tarjetas bancarias.',
      ],
    },
    {
      heading: 'Finalidades',
      body: [
        'Primarias: cotizar, cobrar, preparar y enviar tus pedidos; contactarte por WhatsApp o correo sobre tu pedido; atender solicitudes de distribuidores y mayoristas; verificar que eres mayor de edad.',
        'Secundarias (puedes negarte): enviarte promociones y medir el uso del sitio para mejorarlo.',
      ],
    },
    {
      heading: 'Transferencias',
      body: [
        'Compartimos tus datos únicamente con proveedores que nos ayudan a operar (paquetería, alojamiento del sitio, envío de correos), quienes están obligados a protegerlos. No vendemos tus datos.',
      ],
    },
    {
      heading: 'Derechos ARCO',
      body: [
        `Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, así como revocar tu consentimiento, escribiendo a ${CONTACT_EMAIL} o por WhatsApp al +52 374 102 3424. Responderemos en un plazo máximo de 20 días hábiles.`,
      ],
    },
    {
      heading: 'Cookies',
      body: [
        'Usamos una cookie necesaria para recordar que confirmaste tu mayoría de edad y, solo si lo aceptas, cookies de analítica y publicidad para entender cómo se usa el sitio.',
      ],
    },
    {
      heading: 'Cambios',
      body: ['Cualquier cambio a este aviso se publicará en esta página.'],
    },
  ],
  en: [
    {
      heading: 'Data controller',
      body: [
        'El Gran Santillán, located at Morelos #52, Tequila, Jalisco, 46400, Mexico, is responsible for your personal data under Mexico’s Federal Law on the Protection of Personal Data Held by Private Parties (LFPDPPP).',
      ],
    },
    {
      heading: 'Data we collect',
      body: [
        'Name, WhatsApp number, email (optional), delivery city, state and postal code; for business orders, trade name, legal name and RFC (optional); payment receipts you send us; and anonymous browsing data.',
        'We do not collect sensitive personal data or card details.',
      ],
    },
    {
      heading: 'Purposes',
      body: [
        'Primary: quoting, collecting payment for, preparing and shipping your orders; contacting you on WhatsApp or by email about your order; handling distributor and wholesale requests; confirming you are of legal age.',
        'Secondary (you may opt out): sending promotions and measuring site usage to improve it.',
      ],
    },
    {
      heading: 'Sharing',
      body: [
        'We share your data only with providers that help us operate (couriers, site hosting, email delivery), who must protect it. We never sell your data.',
      ],
    },
    {
      heading: 'Your rights (ARCO)',
      body: [
        `You may access, correct, delete or object to the use of your data, or withdraw consent, by writing to ${CONTACT_EMAIL} or on WhatsApp at +52 374 102 3424. We reply within 20 business days.`,
      ],
    },
    {
      heading: 'Cookies',
      body: [
        'We use one necessary cookie to remember that you confirmed your legal age and, only if you accept, analytics and advertising cookies to understand how the site is used.',
      ],
    },
    { heading: 'Changes', body: ['Any change to this notice will be posted on this page.'] },
  ],
};

export const terms: Record<Locale, LegalSection[]> = {
  es: [
    {
      heading: 'Venta solo a mayores de edad',
      body: ['Vendemos bebidas alcohólicas únicamente a personas mayores de 18 años. Podemos pedir identificación al entregar.'],
    },
    {
      heading: 'Pedidos y cotizaciones',
      body: [
        'Los precios mostrados en el sitio son estimados en pesos mexicanos (MXN). Tu pedido queda confirmado cuando te enviamos la cotización final, que incluye el costo de envío.',
        'El precio de mayoreo aplica por producto al alcanzar la cantidad indicada. Las condiciones para distribuidores se acuerdan directamente.',
      ],
    },
    {
      heading: 'Pago',
      body: [
        'El pago se realiza por transferencia SPEI a la cuenta indicada en tu cotización, usando el número de pedido como referencia. Preparamos el envío al confirmar el pago.',
      ],
    },
    {
      heading: 'Envíos',
      body: [
        'Enviamos a todo México por paquetería. El tiempo de entrega depende del destino y te lo indicamos en la cotización. Te compartimos la guía de rastreo al enviar.',
      ],
    },
    {
      heading: 'Cancelaciones y problemas',
      body: [
        'Puedes cancelar sin costo antes de pagar. Si tu pedido llega dañado o incompleto, avísanos por WhatsApp dentro de las 48 horas siguientes con fotos y lo resolvemos contigo.',
      ],
    },
  ],
  en: [
    {
      heading: 'Adults only',
      body: ['We sell alcoholic beverages only to people aged 18 or over. We may ask for ID on delivery.'],
    },
    {
      heading: 'Orders and quotes',
      body: [
        'Prices on the site are estimates in Mexican pesos (MXN). Your order is confirmed when we send the final quote, which includes shipping.',
        'Wholesale pricing applies per product once you reach the listed quantity. Distributor terms are agreed directly.',
      ],
    },
    {
      heading: 'Payment',
      body: [
        'Payment is made by SPEI bank transfer to the account shown in your quote, using your order number as the reference. We prepare shipment once payment is confirmed.',
      ],
    },
    {
      heading: 'Shipping',
      body: [
        'We ship anywhere in Mexico by courier. Delivery time depends on the destination and is stated in your quote. We share the tracking number when your order ships.',
      ],
    },
    {
      heading: 'Cancellations and issues',
      body: [
        'You can cancel at no cost before paying. If your order arrives damaged or incomplete, message us on WhatsApp within 48 hours with photos and we will make it right.',
      ],
    },
  ],
};
