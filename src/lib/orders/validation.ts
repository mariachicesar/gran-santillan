import { z } from 'zod';
import { MX_STATES } from '@/lib/mx-states';
import { normalizeMxPhone } from '@/lib/whatsapp';

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

/** Error values are message keys in the `order` namespace (err_*). */
export const orderFormSchema = z.object({
  idempotencyKey: z.string().uuid(),
  locale: z.enum(['es', 'en']),
  items: z
    .array(z.object({ productId: z.string().min(1), qty: z.number().int().min(1).max(999) }))
    .min(1, 'items')
    .max(50, 'items'),
  customerName: text(120).min(2, 'name'),
  phone: z.string().refine((v) => normalizeMxPhone(v) !== null, 'phone'),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => v || undefined)
    .pipe(z.string().email('email').optional()),
  city: text(120).min(2, 'city'),
  state: z.enum(MX_STATES, { message: 'state' }),
  postalCode: z.string().trim().regex(/^\d{5}$/, 'postalCode'),
  isBusiness: z.boolean(),
  businessName: optional(160),
  rfc: optional(13),
  notes: optional(1000),
});

export type OrderForm = z.infer<typeof orderFormSchema>;

/** Field name → error key for the client. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? 'form');
    const key = field === 'customerName' ? 'name' : field;
    out[key] ??= issue.message.length < 20 ? issue.message : key;
  }
  return out;
}
