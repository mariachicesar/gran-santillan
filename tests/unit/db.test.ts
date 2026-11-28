import { createTestDb } from '@/lib/db/test-db';
import { nextOrderNumber } from '@/lib/db/client';
import { orders } from '@/lib/db/schema';

const base = {
  idempotencyKey: 'k1',
  locale: 'es' as const,
  status: 'nuevo' as const,
  customerName: 'Ana',
  phone: '523741023424',
  city: 'Tequila',
  state: 'Jalisco',
  postalCode: '46400',
  isBusiness: false,
  estimateSubtotal: 1000,
  ipHash: 'h',
};

test('order numbers are sequential starting at GS-1001', async () => {
  const db = await createTestDb();
  expect(await nextOrderNumber(db)).toBe('GS-1001');
  expect(await nextOrderNumber(db)).toBe('GS-1002');
});

test('order tokens are unique', async () => {
  const db = await createTestDb();
  await db.insert(orders).values({ ...base, number: 'GS-1', token: 'same' });
  await expect(
    db.insert(orders).values({ ...base, number: 'GS-2', token: 'same', idempotencyKey: 'k2' }),
  ).rejects.toThrow();
});
