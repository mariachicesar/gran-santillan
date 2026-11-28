import { NextResponse, type NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { ADMIN_COOKIE, readSession } from './lib/admin/jwt';

const intl = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') return NextResponse.next();
    // Optimistic check only; every admin page and action re-verifies the session.
    const session = await readSession(request.cookies.get(ADMIN_COOKIE)?.value);
    if (!session) return NextResponse.redirect(new URL('/admin/login', request.url));
    return NextResponse.next();
  }
  return intl(request);
}

export const config = {
  // Everything except api, Next internals and files with an extension.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
