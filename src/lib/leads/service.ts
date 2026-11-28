import { eq } from 'drizzle-orm';
import type { DB } from '@/lib/db/client';
import { leads, type LeadStatus } from '@/lib/db/schema';
import { normalizeMxPhone } from '@/lib/whatsapp';

export class LeadError extends Error {
  constructor(public readonly code: 'INVALID_PHONE') {
    super(code);
    this.name = 'LeadError';
  }
}

export type NewLeadInput = {
  kind: 'distribuidor' | 'mayoreo';
  name: string;
  businessName?: string;
  phone: string;
  email?: string;
  city: string;
  state: string;
  channels?: string;
  monthlyVolume?: string;
  message?: string;
  locale: 'es' | 'en';
  ipHash: string;
};

export type Lead = typeof leads.$inferSelect;

export async function createLead(db: DB, input: NewLeadInput): Promise<{ id: string; lead: Lead }> {
  const phone = normalizeMxPhone(input.phone);
  if (!phone) throw new LeadError('INVALID_PHONE');
  const clean = (v?: string) => v?.trim() || null;
  const [lead] = await db
    .insert(leads)
    .values({
      kind: input.kind,
      name: input.name.trim(),
      businessName: clean(input.businessName),
      phone,
      email: clean(input.email),
      city: input.city.trim(),
      state: input.state.trim(),
      channels: clean(input.channels),
      monthlyVolume: clean(input.monthlyVolume),
      message: clean(input.message),
      locale: input.locale,
      ipHash: input.ipHash,
    })
    .returning();
  return { id: lead.id, lead };
}

export async function setLeadStatus(db: DB, id: string, status: LeadStatus): Promise<void> {
  await db.update(leads).set({ status }).where(eq(leads.id, id));
}
