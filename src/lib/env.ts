import { z } from 'zod';

const base = z.object({
  DATABASE_URL: z.string().url(),
  ADMIN_SESSION_SECRET: z.string().min(32, 'must be at least 32 characters'),
  BANK_NAME: z.string().min(1),
  BANK_CLABE: z.string().regex(/^\d{18}$/, 'must be 18 digits'),
  BANK_BENEFICIARY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  OWNER_NOTIFY_EMAILS: z.string().min(3),
  EMAIL_TRANSPORT: z.enum(['memory']).optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
});

/** Throws one readable error listing every missing or invalid setting. */
export function checkServerEnv(env: Record<string, string | undefined> = process.env): void {
  const parsed = base.safeParse(env);
  const problems = parsed.success ? [] : parsed.error.issues.map((i) => `${String(i.path[0])}: ${i.message}`);
  const data = parsed.success ? parsed.data : (env as z.infer<typeof base>);
  if (data.EMAIL_TRANSPORT !== 'memory') {
    if (!env.RESEND_API_KEY) problems.push('RESEND_API_KEY: required to send emails');
    if (!env.EMAIL_FROM) problems.push('EMAIL_FROM: required to send emails');
  }
  if (problems.length) {
    throw new Error(`Missing or invalid environment variables:\n  - ${problems.join('\n  - ')}\nSee .env.example.`);
  }
}
