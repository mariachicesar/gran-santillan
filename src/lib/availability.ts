import { ne } from 'drizzle-orm';
import type { DB } from '@/lib/db/client';
import { availability, type AvailabilityState } from '@/lib/db/schema';

/** Products the owners marked agotado/temporada. Anything not listed is available. */
export async function getUnavailable(db: DB): Promise<Record<string, Exclude<AvailabilityState, 'disponible'>>> {
  const rows = await db.select().from(availability).where(ne(availability.state, 'disponible'));
  return Object.fromEntries(rows.map((r) => [r.productId, r.state as Exclude<AvailabilityState, 'disponible'>]));
}
