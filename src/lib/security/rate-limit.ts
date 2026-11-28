import { createHmac } from 'node:crypto';
import { and, count, eq, gt } from 'drizzle-orm';
import type { DB } from '@/lib/db/client';
import { leads, orders } from '@/lib/db/schema';

export const MAX_PER_HOUR = 5;

/** Salted so stored hashes can't be reversed to IPs. */
export function hashIp(ip: string): string {
  return createHmac('sha256', process.env.ADMIN_SESSION_SECRET ?? 'dev-salt').update(ip).digest('hex').slice(0, 32);
}

export async function isRateLimited(db: DB, ipHash: string, kind: 'order' | 'lead'): Promise<boolean> {
  const table = kind === 'order' ? orders : leads;
  const since = new Date(Date.now() - 60 * 60 * 1000);
  const [row] = await db
    .select({ n: count() })
    .from(table)
    .where(and(eq(table.ipHash, ipHash), gt(table.createdAt, since)));
  return Number(row.n) >= MAX_PER_HOUR;
}
