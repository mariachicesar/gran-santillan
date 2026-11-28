/** Shared by the browser (pre-check) and the server (authoritative check). */
export const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'];

/** Vercel caps request bodies at 4.5 MB; leave room for multipart overhead. Large photos are shrunk in the browser first. */
export const MAX_RECEIPT_BYTES = 4 * 1024 * 1024;

const BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  pdf: 'application/pdf',
};

/** Many non-Safari browsers report '' or octet-stream for HEIC; fall back to the file extension. */
export function resolveReceiptType(file: { type: string; name?: string }): string {
  if (RECEIPT_TYPES.includes(file.type)) return file.type;
  if (file.type && file.type !== 'application/octet-stream') return file.type;
  const ext = file.name?.split('.').pop()?.toLowerCase() ?? '';
  return BY_EXTENSION[ext] ?? '';
}

export function validateReceipt(file: {
  type: string;
  size: number;
  name?: string;
}): { ok: true } | { ok: false; reason: 'TYPE' | 'SIZE' | 'EMPTY' } {
  if (!RECEIPT_TYPES.includes(resolveReceiptType(file))) return { ok: false, reason: 'TYPE' };
  if (file.size <= 0) return { ok: false, reason: 'EMPTY' };
  if (file.size > MAX_RECEIPT_BYTES) return { ok: false, reason: 'SIZE' };
  return { ok: true };
}

const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
const HEIF_BRANDS = ['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1', 'heif'];

/** What the file really is, from its first bytes; null if it isn't an accepted receipt format. */
export function sniffReceiptType(b: Uint8Array): string | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 8 && b[0] === 0x89 && ascii(b, 1, 4) === 'PNG') return 'image/png';
  if (b.length >= 5 && ascii(b, 0, 5) === '%PDF-') return 'application/pdf';
  if (b.length >= 12 && ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP') return 'image/webp';
  if (b.length >= 12 && ascii(b, 4, 8) === 'ftyp' && HEIF_BRANDS.includes(ascii(b, 8, 12))) return 'image/heic';
  return null;
}
