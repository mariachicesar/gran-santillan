import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import type { DB } from '@/lib/db/client';
import { adminUsers } from '@/lib/db/schema';
import type { AdminSession } from './jwt';

export { ADMIN_COOKIE, SESSION_SECONDS, createSession, readSession, type AdminSession } from './jwt';

// Equalizes timing when the email doesn't exist.
const DUMMY_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8.3o5Q6cWm2s6wq1q5Pq6xJ6f2YH0a';

export async function verifyLogin(db: DB, email: string, password: string): Promise<AdminSession | null> {
  const normalized = email.trim().toLowerCase();
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, normalized));
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  return user && ok ? { id: user.id, email: user.email } : null;
}
