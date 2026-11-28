import { createTestDb } from '@/lib/db/test-db';
import { leads } from '@/lib/db/schema';
import { createLead, setLeadStatus, LeadError, type NewLeadInput } from '@/lib/leads/service';

const input = (over: Partial<NewLeadInput> = {}): NewLeadInput => ({
  kind: 'distribuidor',
  name: 'Luis Pérez',
  businessName: 'Vinos Luis',
  phone: '(331) 234-5678',
  city: 'Tepic',
  state: 'Nayarit',
  monthlyVolume: '50 garrafas',
  locale: 'es',
  ipHash: 'h',
  ...over,
});

test('saves a lead as nuevo with a normalized phone', async () => {
  const db = await createTestDb();
  const { id } = await createLead(db, input());
  const [row] = await db.select().from(leads);
  expect(row).toMatchObject({ id, status: 'nuevo', phone: '523312345678', kind: 'distribuidor', businessName: 'Vinos Luis' });
});

test('rejects an invalid phone', async () => {
  const db = await createTestDb();
  await expect(createLead(db, input({ phone: '123' }))).rejects.toBeInstanceOf(LeadError);
  expect(await db.select().from(leads)).toHaveLength(0);
});

test('status can be updated', async () => {
  const db = await createTestDb();
  const { id } = await createLead(db, input());
  await setLeadStatus(db, id, 'contactado');
  const [row] = await db.select().from(leads);
  expect(row.status).toBe('contactado');
});
