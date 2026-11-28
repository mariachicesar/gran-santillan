import { MAX_RECEIPT_BYTES, resolveReceiptType, sniffReceiptType, validateReceipt } from '@/lib/storage/receipt-rules';

test('accepts iPhone HEIC photos', () => {
  expect(validateReceipt({ type: 'image/heic', size: 3e6 })).toEqual({ ok: true });
});

test.each(['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])('accepts %s', (type) => {
  expect(validateReceipt({ type, size: 1e6 })).toEqual({ ok: true });
});

test('rejects files over the limit', () => {
  expect(validateReceipt({ type: 'application/pdf', size: 12e6 })).toEqual({ ok: false, reason: 'SIZE' });
  expect(validateReceipt({ type: 'image/png', size: MAX_RECEIPT_BYTES + 1 })).toEqual({ ok: false, reason: 'SIZE' });
});

test('rejects other types and empty files', () => {
  expect(validateReceipt({ type: 'text/html', size: 100 })).toEqual({ ok: false, reason: 'TYPE' });
  expect(validateReceipt({ type: 'image/png', size: 0 })).toEqual({ ok: false, reason: 'EMPTY' });
});

test('limit stays under Vercel’s 4.5 MB request cap', () => {
  expect(MAX_RECEIPT_BYTES).toBeLessThanOrEqual(4 * 1024 * 1024);
});

test.each([
  ['', 'IMG_2041.HEIC'],
  ['application/octet-stream', 'foto.heif'],
  ['', 'recibo.pdf'],
])('falls back to the file extension when the browser gives type %j (%s)', (type, name) => {
  expect(validateReceipt({ type, name, size: 1e6 })).toEqual({ ok: true });
});

test('resolveReceiptType prefers a real type, then the extension', () => {
  expect(resolveReceiptType({ type: 'image/png', name: 'x.heic' })).toBe('image/png');
  expect(resolveReceiptType({ type: '', name: 'x.HEIC' })).toBe('image/heic');
  expect(resolveReceiptType({ type: '', name: 'x.exe' })).toBe('');
});

const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)));

test.each([
  [bytes([0xff, 0xd8, 0xff, 0xe0]), 'image/jpeg'],
  [bytes([0x89], 'PNG', [0x0d, 0x0a, 0x1a, 0x0a]), 'image/png'],
  [bytes('%PDF-1.7'), 'application/pdf'],
  [bytes('RIFF', [0, 0, 0, 0], 'WEBP'), 'image/webp'],
  [bytes([0, 0, 0, 0x18], 'ftypheic'), 'image/heic'],
  [bytes([0, 0, 0, 0x18], 'ftypmif1'), 'image/heic'],
])('sniffs real file contents', (b, type) => {
  expect(sniffReceiptType(b)).toBe(type);
});

test('sniffing rejects HTML or scripts dressed up as images', () => {
  expect(sniffReceiptType(bytes('<html><script>alert(1)</script>'))).toBeNull();
  expect(sniffReceiptType(bytes('<svg onload=alert(1)>'))).toBeNull();
});
