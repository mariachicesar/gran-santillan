import type { LeadStatus, OrderStatus } from '@/lib/db/schema';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  nuevo: 'Nuevo',
  cotizado: 'Cotizado',
  comprobante_recibido: 'Comprobante recibido',
  pagado: 'Pagado',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  nuevo: 'Nuevo',
  contactado: 'Contactado',
  en_negociacion: 'En negociación',
  cerrado: 'Cerrado',
  descartado: 'Descartado',
};
