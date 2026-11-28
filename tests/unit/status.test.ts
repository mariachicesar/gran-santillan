import type { OrderStatus } from '@/lib/db/schema';
import { canTransition } from '@/lib/orders/status';

const S: OrderStatus[] = ['nuevo', 'cotizado', 'comprobante_recibido', 'pagado', 'enviado', 'entregado', 'cancelado'];
const ALLOWED = new Set([
  'nuevo>cotizado',
  'cotizado>cotizado',
  'cotizado>comprobante_recibido',
  'cotizado>pagado',
  'comprobante_recibido>pagado',
  'comprobante_recibido>cotizado',
  'pagado>enviado',
  'enviado>entregado',
  'nuevo>cancelado',
  'cotizado>cancelado',
  'comprobante_recibido>cancelado',
  'pagado>cancelado',
  'enviado>cancelado',
]);
test.each(S.flatMap((f) => S.map((t) => [f, t] as const)))('canTransition %s → %s', (f, t) => {
  expect(canTransition(f, t)).toBe(ALLOWED.has(`${f}>${t}`));
});
