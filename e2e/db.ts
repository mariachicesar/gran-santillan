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

/** Insert an order directly (bypassing the UI) in any status. */
export async function seedOrder(
  over: Record<string, unknown> = {},
): Promise<{ id: string; number: string; token: string }> {
  const n = Math.floor(Math.random() * 1e9);
  const token = `seed${String(n).padStart(28, '0')}`.slice(0, 32);
  const row = {
    number: `GS-T${n}`,
    token,
    idempotency_key: `seed-${n}`,
    locale: 'es',
    status: 'nuevo',
    customer_name: 'Cliente Semilla',
    phone: '523311270372',
    city: 'Guadalajara',
    state: 'Jalisco',
    postal_code: '44100',
    estimate_subtotal: 210000,
    ip_hash: 'seed',
    ...over,
  };
  const cols = Object.keys(row);
  const [o] = await query<{ id: string; number: string; token: string }>(
    `insert into orders (${cols.join(',')}) values (${cols.map((_, i) => `$${i + 1}`).join(',')}) returning id, number, token`,
    Object.values(row),
  );
  await query(
    `insert into order_items (order_id, product_id, qty, tier, unit_price, line_total) values ($1, 'blanco-5l', 6, 'mayoreo', 35000, 210000)`,
    [o.id],
  );
  return o;
}
