/** Shared by the browser (pre-check) and the server (authoritative check). */
export const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'];

/** Vercel caps request bodies at 4.5 MB; leave room for multipart overhead. Large photos are shrunk in the browser first. */
export const MAX_RECEIPT_BYTES = 4 * 1024 * 1024;

export function validateReceipt(file: { type: string; size: number }): { ok: true } | { ok: false; reason: 'TYPE' | 'SIZE' | 'EMPTY' } {
  if (!RECEIPT_TYPES.includes(file.type)) return { ok: false, reason: 'TYPE' };
  if (file.size <= 0) return { ok: false, reason: 'EMPTY' };
  if (file.size > MAX_RECEIPT_BYTES) return { ok: false, reason: 'SIZE' };
  return { ok: true };
}
