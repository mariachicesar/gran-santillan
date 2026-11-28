import { MAX_RECEIPT_BYTES, validateReceipt } from '@/lib/storage/receipt-rules';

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
