// E2E server: in-memory Postgres (PGlite) over a socket + `next start`.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';

const DB_PORT = 5499;
const APP_PORT = process.argv[2] ?? '3100';

const pg = await PGlite.create();
await migrate(drizzle(pg), { migrationsFolder: path.resolve('drizzle') });
const server = new PGLiteSocketServer({ db: pg, port: DB_PORT, host: '127.0.0.1', maxConnections: 8 });
await server.start();
console.log(`[e2e] PGlite on 127.0.0.1:${DB_PORT}`);

const env = {
  ...process.env,
  DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${DB_PORT}/postgres?sslmode=disable`,
  EMAIL_TRANSPORT: 'memory',
  E2E: '1',
  OWNER_NOTIFY_EMAILS: 'owner@example.com',
  NEXT_PUBLIC_SITE_URL: `http://localhost:${APP_PORT}`,
  ADMIN_SESSION_SECRET: 'e2e-secret-e2e-secret-e2e-secret-e2e',
  BANK_NAME: 'BBVA',
  BANK_CLABE: '012345678901234567',
  BANK_BENEFICIARY: 'El Gran Santillán',
  // `next start` also loads .env.local, which after `vercel env pull` holds the production Blob token.
  // An empty value here wins over it, so receipts stay in the local .receipts/ folder.
  BLOB_READ_WRITE_TOKEN: '',
};
const next = spawn(process.execPath, [path.resolve('node_modules/next/dist/bin/next'), 'start', '-p', APP_PORT], {
  env,
  stdio: 'inherit',
});
const stop = async () => {
  next.kill();
  await server.stop();
  await pg.close();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
next.on('exit', (code) => process.exit(code ?? 0));
