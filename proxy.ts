// proxy.ts (à la racine du projet) — protège le panel admin
import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, isValidSessionToken } from './app/_lib/auth';

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protéger uniquement /admin/dashboard
  if (pathname.startsWith('/admin/dashboard')) {
    if (!isValidSessionToken(req.cookies.get(SESSION_COOKIE)?.value)) {
      return NextResponse.redirect(new URL('/admin', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/dashboard/:path*'],
};
