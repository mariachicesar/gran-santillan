import { sql } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema';

/** Any Postgres-backed Drizzle instance with our schema (Neon, node-postgres, PGlite). */
export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

let db: DB | undefined;

function isLocal(url: string) {
  const host = new URL(url).hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

/** Singleton. Neon serverless driver in production; node-postgres for local URLs (e2e PGlite socket). */
export async function getDb(): Promise<DB> {
  if (db) return db;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  if (isLocal(url)) {
    const { drizzle } = await import('drizzle-orm/node-postgres');
    const { Pool } = await import('pg');
    db = drizzle(new Pool({ connectionString: url, max: 1 }), { schema }) as unknown as DB;
  } else {
    const { drizzle } = await import('drizzle-orm/neon-serverless');
    const { Pool } = await import('@neondatabase/serverless');
    db = drizzle(new Pool({ connectionString: url }), { schema }) as unknown as DB;
  }
  return db;
}

export async function nextOrderNumber(database: DB): Promise<string> {
  const rows = await database.execute<{ n: string }>(sql`select nextval('order_number_seq')::text as n`);
  const first = (Array.isArray(rows) ? rows[0] : (rows as unknown as { rows: { n: string }[] }).rows[0]) as {
    n: string;
  };
  return `GS-${first.n}`;
}
