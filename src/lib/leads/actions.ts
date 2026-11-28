'use server';

import { z } from 'zod';
import { getDb } from '@/lib/db/client';
import { getTransport } from '@/lib/email/transport';
import { notify } from '@/lib/email/notify';
import { MX_STATES } from '@/lib/mx-states';
import { isRateLimited } from '@/lib/security/rate-limit';
import { clientIpHash, isBot } from '@/lib/security/request';
import { normalizeMxPhone } from '@/lib/whatsapp';
import { fieldErrors } from '@/lib/orders/validation';
import { createLead } from './service';

export type SubmitLeadResult = { ok: true; name: string } | { ok: false; errors: Record<string, string> };

const opt = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

const schema = z.object({
  kind: z.enum(['distribuidor', 'mayoreo']),
  locale: z.enum(['es', 'en']),
  customerName: z.string().trim().min(2, 'name').max(120),
  businessName: opt(160),
  phone: z.string().refine((v) => normalizeMxPhone(v) !== null, 'phone'),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => v || undefined)
    .pipe(z.string().email('email').optional()),
  city: z.string().trim().min(2, 'city').max(120),
  state: z.enum(MX_STATES, { message: 'state' }),
  channels: opt(300),
  monthlyVolume: opt(120),
  message: opt(2000),
});

export async function submitLead(_prev: SubmitLeadResult | null, formData: FormData): Promise<SubmitLeadResult> {
  const get = (k: string) => (formData.get(k) ?? '') as string;
  const parsed = schema.safeParse({
    kind: get('kind'),
    locale: get('locale'),
    customerName: get('name'),
    businessName: get('businessName'),
    phone: get('phone'),
    email: get('email'),
    city: get('city'),
    state: get('state'),
    channels: get('channels'),
    monthlyVolume: get('monthlyVolume'),
    message: get('message'),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const f = parsed.data;
  if (await isBot()) return { ok: false, errors: { form: 'generic' } };

  try {
    const db = await getDb();
    const ipHash = await clientIpHash();
    if (await isRateLimited(db, ipHash, 'lead')) return { ok: false, errors: { form: 'rate' } };
    const { lead } = await createLead(db, { ...f, name: f.customerName, ipHash });
    await notify(getTransport()).newLeadOwner(lead);
    return { ok: true, name: f.customerName };
  } catch (err) {
    console.error('[submitLead]', err);
    return { ok: false, errors: { form: 'generic' } };
  }
}
