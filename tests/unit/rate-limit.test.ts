import { createTestDb } from '@/lib/db/test-db';
import { orders, leads } from '@/lib/db/schema';
import { hashIp, isRateLimited } from '@/lib/security/rate-limit';

const order = (i: number, createdAt = new Date()) => ({
  number: `GS-${i}`,
  token: `t${i}`,
  idempotencyKey: `k${i}`,
  locale: 'es' as const,
  customerName: 'x',
  phone: '523741023424',
  city: 'c',
  state: 's',
  postalCode: '1',
  estimateSubtotal: 1,
  ipHash: 'ip-a',
  createdAt,
});

test('allows 4 orders an hour, blocks the 5th', async () => {
  const db = await createTestDb();
  await db.insert(orders).values([1, 2, 3, 4].map((i) => order(i)));
  expect(await isRateLimited(db, 'ip-a', 'order')).toBe(false);
  await db.insert(orders).values(order(5));
  expect(await isRateLimited(db, 'ip-a', 'order')).toBe(true);
  expect(await isRateLimited(db, 'ip-b', 'order')).toBe(false);
});

test('rows older than an hour do not count', async () => {
  const db = await createTestDb();
  const old = new Date(Date.now() - 61 * 60 * 1000);
  await db.insert(orders).values([1, 2, 3, 4].map((i) => order(i)));
  await db.insert(orders).values(order(5, old));
  expect(await isRateLimited(db, 'ip-a', 'order')).toBe(false);
});

test('leads are limited separately', async () => {
  const db = await createTestDb();
  await db.insert(orders).values([1, 2, 3, 4, 5].map((i) => order(i)));
  expect(await isRateLimited(db, 'ip-a', 'lead')).toBe(false);
  await db.insert(leads).values(
    [1, 2, 3, 4, 5].map(() => ({
      kind: 'distribuidor' as const,
      name: 'n',
      phone: '523741023424',
      city: 'c',
      state: 's',
      locale: 'es' as const,
      ipHash: 'ip-a',
    })),
  );
  expect(await isRateLimited(db, 'ip-a', 'lead')).toBe(true);
});

test('hashIp is stable, salted and not the raw ip', () => {
  expect(hashIp('1.2.3.4')).toBe(hashIp('1.2.3.4'));
  expect(hashIp('1.2.3.4')).not.toBe(hashIp('1.2.3.5'));
  expect(hashIp('1.2.3.4')).not.toContain('1.2.3.4');
});
