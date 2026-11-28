import type { OrderStatus } from '@/lib/db/schema';

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  nuevo: ['cotizado'],
  cotizado: ['cotizado', 'comprobante_recibido', 'pagado'],
  comprobante_recibido: ['pagado', 'cotizado'],
  pagado: ['enviado'],
  enviado: ['entregado'],
  entregado: [],
  cancelado: [],
};

const TERMINAL: OrderStatus[] = ['entregado', 'cancelado'];

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  if (to === 'cancelado') return !TERMINAL.includes(from);
  return NEXT[from].includes(to);
}

/** Customer-facing progress order (cancelado excluded). */
export const STATUS_FLOW: OrderStatus[] = ['nuevo', 'cotizado', 'comprobante_recibido', 'pagado', 'enviado', 'entregado'];
