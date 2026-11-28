import pg from 'pg';

/** Direct SQL against the e2e PGlite socket started by e2e/serve.mjs. */
export async function query<T = Record<string, unknown>>(text: string, values: unknown[] = []): Promise<T[]> {
  const client = new pg.Client({ connectionString: 'postgres://postgres:postgres@127.0.0.1:5499/postgres' });
  await client.connect();
  try {
    return (await client.query(text, values)).rows as T[];
  } finally {
    await client.end();
  }
}
