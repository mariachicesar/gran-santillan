'use client';

import { useActionState } from 'react';
import { adminSetStatus, type AdminResult } from '@/lib/admin/actions';
import type { OrderStatus } from '@/lib/db/schema';

const field = 'w-full rounded border border-oro/35 bg-black/30 px-3 py-2 text-base';

export function StatusActions({
  orderId,
  status,
  carrier,
  trackingNumber,
}: {
  orderId: string;
  status: OrderStatus;
  carrier: string | null;
  trackingNumber: string | null;
}) {
  const [state, action, pending] = useActionState<AdminResult | null, FormData>(adminSetStatus.bind(null, orderId), null);

  const canPay = status === 'cotizado' || status === 'comprobante_recibido';
  const canShip = status === 'pagado';
  const canDeliver = status === 'enviado';
  const canCancel = !['entregado', 'cancelado'].includes(status);
  if (!canPay && !canShip && !canDeliver && !canCancel) return null;

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-oro/25 p-4">
      <h2 className="font-display text-2xl">Estado</h2>
      {state && !state.ok ? (
        <p role="alert" className="text-sm text-[#ff9b85]">
          {state.error}
        </p>
      ) : null}
      {canPay ? (
        <form action={action}>
          <input type="hidden" name="to" value="pagado" />
          <button type="submit" disabled={pending} className="w-full rounded bg-agave px-4 py-3 font-semibold disabled:opacity-60">
            Marcar pagado
          </button>
        </form>
      ) : null}
      {canShip ? (
        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="to" value="enviado" />
          <label className="flex flex-col gap-1 text-sm">
            Paquetería
            <input name="carrier" defaultValue={carrier ?? ''} className={field} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Guía
            <input name="trackingNumber" defaultValue={trackingNumber ?? ''} className={field} />
          </label>
          <button type="submit" disabled={pending} className="rounded bg-agave px-4 py-3 font-semibold disabled:opacity-60">
            Marcar enviado
          </button>
        </form>
      ) : null}
      {canDeliver ? (
        <form action={action}>
          <input type="hidden" name="to" value="entregado" />
          <button type="submit" disabled={pending} className="w-full rounded bg-agave px-4 py-3 font-semibold disabled:opacity-60">
            Marcar entregado
          </button>
        </form>
      ) : null}
      {canCancel ? (
        <form
          action={action}
          onSubmit={(e) => {
            if (!confirm('¿Cancelar este pedido?')) e.preventDefault();
          }}
        >
          <input type="hidden" name="to" value="cancelado" />
          <button type="submit" disabled={pending} className="w-full rounded border border-[#ff9b85]/60 px-4 py-2 text-sm text-[#ff9b85]">
            Cancelar pedido
          </button>
        </form>
      ) : null}
    </section>
  );
}
