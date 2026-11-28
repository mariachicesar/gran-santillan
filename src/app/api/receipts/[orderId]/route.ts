import { connection } from 'next/server';
import { getAdmin } from '@/lib/admin/auth';
import { getDb } from '@/lib/db/client';
import { getOrderById } from '@/lib/orders/service';
import { readReceipt } from '@/lib/storage/receipts';

export async function GET(_req: Request, ctx: RouteContext<'/api/receipts/[orderId]'>) {
  await connection();
  if (!(await getAdmin())) return new Response('Forbidden', { status: 403 });
  const { orderId } = await ctx.params;
  const order = await getOrderById(await getDb(), orderId);
  if (!order?.receiptBlobPath) return new Response('Not found', { status: 404 });
  const file = await readReceipt(order.receiptBlobPath);
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(file.body as BodyInit, {
    headers: {
      'Content-Type': file.contentType,
      'Cache-Control': 'private, no-store',
      // Uploaded by customers: never let the browser reinterpret it or run it as this site.
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "sandbox; default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
      'Content-Disposition': `inline; filename="${order.number}-comprobante"`,
    },
  });
}
