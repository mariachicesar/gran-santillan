import { checkServerEnv } from '@/lib/env';

const good = {
  DATABASE_URL: 'postgres://u:p@db.example/neondb',
  ADMIN_SESSION_SECRET: 'x'.repeat(40),
  BANK_NAME: 'BBVA',
  BANK_CLABE: '012345678901234567',
  BANK_BENEFICIARY: 'El Gran Santillán',
  NEXT_PUBLIC_SITE_URL: 'https://elgransantillan.com',
  RESEND_API_KEY: 're_123',
  EMAIL_FROM: 'El Gran Santillán <pedidos@elgransantillan.com>',
  OWNER_NOTIFY_EMAILS: 'a@b.mx',
};

test('a complete environment passes', () => {
  expect(() => checkServerEnv(good)).not.toThrow();
});

test('a missing CLABE is named in the error', () => {
  const { BANK_CLABE: _omit, ...rest } = good;
  void _omit;
  expect(() => checkServerEnv(rest)).toThrow(/BANK_CLABE/);
});

test('a CLABE must be 18 digits', () => {
  expect(() => checkServerEnv({ ...good, BANK_CLABE: '1234' })).toThrow(/BANK_CLABE/);
});

test('a short session secret is rejected', () => {
  expect(() => checkServerEnv({ ...good, ADMIN_SESSION_SECRET: 'short' })).toThrow(/ADMIN_SESSION_SECRET/);
});

test('Resend is optional when emails are kept in memory', () => {
  const { RESEND_API_KEY: _r, ...rest } = good;
  void _r;
  expect(() => checkServerEnv({ ...rest, EMAIL_TRANSPORT: 'memory' })).not.toThrow();
  expect(() => checkServerEnv(rest)).toThrow(/RESEND_API_KEY/);
});
