import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, readSession, type AdminSession } from './session';

export async function getAdmin(): Promise<AdminSession | null> {
  return readSession((await cookies()).get(ADMIN_COOKIE)?.value);
}

/** For pages: redirects to login. */
export async function requireAdminPage(): Promise<AdminSession> {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

/** For server actions and route handlers: throws. */
export async function requireAdmin(): Promise<AdminSession> {
  const admin = await getAdmin();
  if (!admin) throw new Error('UNAUTHORIZED');
  return admin;
}
