// app/api/admin/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, SESSION_MAX_AGE, checkCredentials, createSessionToken } from '../../../_lib/auth';

export async function POST(req: NextRequest) {
  const { username, password } = await req.json().catch(() => ({}));
  const token = checkCredentials(username, password) ? createSessionToken() : null;
  if (!token) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  });
  return NextResponse.json({ ok: true });
}
