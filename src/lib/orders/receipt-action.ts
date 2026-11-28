'use server';

import { getDb } from '@/lib/db/client';
import { getTransport } from '@/lib/email/transport';
import { notify } from '@/lib/email/notify';
import { storeReceipt } from '@/lib/storage/receipts';
import { sniffReceiptType, validateReceipt } from '@/lib/storage/receipt-rules';
import { attachReceipt, getOrderByToken, OrderError } from './service';

export type UploadReceiptResult = { ok: true } | { ok: false; error: 'TYPE' | 'SIZE' | 'EMPTY' | 'STATE' | 'GENERIC' };

export async function uploadReceipt(
  token: string,
  _prev: UploadReceiptResult | null,
  formData: FormData,
): Promise<UploadReceiptResult> {
  const file = formData.get('receipt');
  if (!(file instanceof File)) return { ok: false, error: 'EMPTY' };
  const check = validateReceipt(file);
  if (!check.ok) return { ok: false, error: check.reason };
  // Trust the bytes, not the name or the browser's claim.
  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = sniffReceiptType(bytes);
  if (!contentType) return { ok: false, error: 'TYPE' };

  try {
    const db = await getDb();
    const order = await getOrderByToken(db, token);
    if (!order) return { ok: false, error: 'GENERIC' };
    if (order.status !== 'cotizado') return { ok: false, error: 'STATE' };
    const blobPath = await storeReceipt(order.number, bytes, contentType);
    await attachReceipt(db, token, blobPath);
    await notify(getTransport()).receiptReceivedOwner(order);
    return { ok: true };
  } catch (err) {
    if (err instanceof OrderError && err.code === 'INVALID_TRANSITION') return { ok: false, error: 'STATE' };
    console.error('[uploadReceipt]', err);
    return { ok: false, error: 'GENERIC' };
  }
}
