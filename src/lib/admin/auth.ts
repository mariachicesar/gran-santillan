import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, readSession, type AdminSession } from './session';

export async function getAdmin(): Promise<AdminSession | null> {
  return readSession((await cookies()).get(ADMIN_COOKIE)?.value);
}

/**
 * For admin pages and server actions: an expired or missing session sends the owner to the login
 * screen (redirect works from actions) instead of surfacing an error page.
 * Route handlers check getAdmin() themselves and answer 403.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}
