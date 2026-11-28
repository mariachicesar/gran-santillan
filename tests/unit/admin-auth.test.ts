import bcrypt from 'bcryptjs';
import { createTestDb } from '@/lib/db/test-db';
import { adminUsers } from '@/lib/db/schema';
import { createSession, readSession, verifyLogin } from '@/lib/admin/session';

beforeAll(() => {
  process.env.ADMIN_SESSION_SECRET = 'test-secret-test-secret-test-secret-123';
});

test('verifyLogin accepts the right password and rejects others', async () => {
  const db = await createTestDb();
  await db.insert(adminUsers).values({
    email: 'hermano@gs.mx',
    name: 'Hermano',
    passwordHash: await bcrypt.hash('agave-azul-2026', 10),
  });
  expect(await verifyLogin(db, 'Hermano@GS.mx ', 'agave-azul-2026')).toMatchObject({ email: 'hermano@gs.mx' });
  expect(await verifyLogin(db, 'hermano@gs.mx', 'wrong')).toBeNull();
  expect(await verifyLogin(db, 'nadie@gs.mx', 'agave-azul-2026')).toBeNull();
});

test('a session round-trips', async () => {
  const token = await createSession({ id: 'u1', email: 'hermano@gs.mx' });
  expect(await readSession(token)).toEqual({ id: 'u1', email: 'hermano@gs.mx' });
});

test('a tampered session is rejected', async () => {
  const token = await createSession({ id: 'u1', email: 'hermano@gs.mx' });
  const [h, p, s] = token.split('.');
  const forged = Buffer.from(JSON.stringify({ sub: 'u1', email: 'atacante@x.com', exp: 9999999999 })).toString('base64url');
  expect(await readSession(`${h}.${forged}.${s}`)).toBeNull();
  expect(await readSession(`${h}.${p}.${s.slice(0, -2)}xx`)).toBeNull();
  expect(await readSession('garbage')).toBeNull();
  expect(await readSession(undefined)).toBeNull();
});

test('an expired session is rejected', async () => {
  const token = await createSession({ id: 'u1', email: 'hermano@gs.mx' }, -10);
  expect(await readSession(token)).toBeNull();
});
