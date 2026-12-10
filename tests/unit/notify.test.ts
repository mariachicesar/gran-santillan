import { memoryTransport } from '@/lib/email/transport';
import { notify, type NotifyOrder, type NotifyLead } from '@/lib/email/notify';

beforeEach(() => {
  process.env.OWNER_NOTIFY_EMAILS = 'a@gs.mx, b@gs.mx';
  process.env.NEXT_PUBLIC_SITE_URL = 'https://gs.example';
});

const order = (over: Partial<NotifyOrder> = {}): NotifyOrder => ({
  number: 'GS-1001',
  token: 'tok_abcdefghijklmnopqrstuvwxyz0123',
  locale: 'en',
  customerName: 'Ana',
  phone: '523311270372',
  email: 'ana@example.com',
  city: 'Guadalajara',
  state: 'Jalisco',
  estimateSubtotal: 210000,
  shippingCentavos: 25000,
  totalCentavos: 235000,
  carrier: null,
  trackingNumber: null,
  items: [{ productId: 'blanco-5l', qty: 6, unitPrice: 35000, lineTotal: 210000 }],
  ...over,
});
const bank = { bankName: 'BBVA', clabe: '012345678901234567', beneficiary: 'El Gran Santillán' };

test('quote email in English carries amount, CLABE, reference and status link', async () => {
  const t = memoryTransport();
  await notify(t).quoteReady(order(), bank);
  expect(t.sent).toHaveLength(1);
  const m = t.sent[0];
  expect(m.to).toEqual(['ana@example.com']);
  expect(m.subject).toMatch(/quote/i);
  expect(m.subject).toContain('GS-1001');
  expect(m.html).toContain('012345678901234567');
  expect(m.html).toContain('$2,350.00 MXN');
  expect(m.html).toContain('GS-1001');
  expect(m.html).toContain('https://gs.example/en/pedido/tok_abcdefghijklmnopqrstuvwxyz0123');
});

test('quote email in Spanish for a Spanish order', async () => {
  const t = memoryTransport();
  await notify(t).quoteReady(order({ locale: 'es' }), bank);
  expect(t.sent[0].subject).toMatch(/cotización/i);
  expect(t.sent[0].html).toContain('/es/pedido/');
});

test('customer emails are skipped without an email address', async () => {
  const t = memoryTransport();
  await notify(t).orderReceived(order({ email: null }));
  expect(t.sent).toHaveLength(0);
});

test('shipped email includes carrier and tracking', async () => {
  const t = memoryTransport();
  await notify(t).orderShipped(order({ carrier: 'Estafeta', trackingNumber: 'EST123' }));
  expect(t.sent[0].html).toContain('Estafeta');
  expect(t.sent[0].html).toContain('EST123');
});

test('owner gets a Spanish new-order email at every owner address', async () => {
  const t = memoryTransport();
  await notify(t).newOrderOwner(order());
  expect(t.sent[0].to).toEqual(['a@gs.mx', 'b@gs.mx']);
  expect(t.sent[0].subject).toBe('Nuevo pedido GS-1001');
  expect(t.sent[0].html).toContain('Ana');
  expect(t.sent[0].html).toContain('523311270372');
});

test('owner gets lead notifications', async () => {
  const t = memoryTransport();
  const lead: NotifyLead = {
    kind: 'distribuidor',
    name: 'Luis',
    businessName: 'Vinos Luis',
    phone: '523312345678',
    email: null,
    city: 'Tepic',
    state: 'Nayarit',
    channels: 'tiendas',
    monthlyVolume: '50 garrafas',
    message: 'Hola',
  };
  await notify(t).newLeadOwner(lead);
  expect(t.sent[0].subject).toBe('Nuevo distribuidor: Vinos Luis (Tepic)');
  expect(t.sent[0].html).toContain('50 garrafas');
});

test('a failing transport does not throw to the caller', async () => {
  const t = { send: async () => Promise.reject(new Error('down')) };
  await expect(notify(t).newOrderOwner(order())).resolves.toBeUndefined();
});
