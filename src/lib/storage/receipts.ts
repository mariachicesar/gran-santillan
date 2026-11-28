import 'server-only';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'application/pdf': 'pdf',
};

/** Without a Blob token (local dev, e2e) receipts go to a git-ignored folder. */
const LOCAL_DIR = path.join(process.cwd(), '.receipts');
const hasBlobToken = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** `contentType` is the sniffed type (see sniffReceiptType), not what the browser claimed. */
export async function storeReceipt(orderNumber: string, bytes: Uint8Array, contentType: string): Promise<string> {
  const pathname = `receipts/${orderNumber}-${Date.now()}.${EXT[contentType] ?? 'bin'}`;
  if (hasBlobToken()) {
    const { put } = await import('@vercel/blob');
    const blob = await put(pathname, Buffer.from(bytes), { access: 'private', contentType, addRandomSuffix: true });
    return blob.pathname;
  }
  await mkdir(path.join(LOCAL_DIR, 'receipts'), { recursive: true });
  await writeFile(path.join(LOCAL_DIR, pathname), bytes);
  return pathname;
}

/** For the admin viewer. */
export async function readReceipt(pathname: string): Promise<{ body: ReadableStream | Buffer; contentType: string } | null> {
  if (!pathname.startsWith('receipts/') || pathname.includes('..')) return null;
  const ext = pathname.split('.').pop() ?? '';
  const contentType = Object.entries(EXT).find(([, e]) => e === ext)?.[0] ?? 'application/octet-stream';
  if (hasBlobToken()) {
    const { get } = await import('@vercel/blob');
    const res = await get(pathname, { access: 'private' });
    if (!res || !res.stream) return null;
    return { body: res.stream, contentType: res.blob.contentType ?? contentType };
  }
  try {
    return { body: await readFile(path.join(LOCAL_DIR, pathname)), contentType };
  } catch {
    return null;
  }
}
