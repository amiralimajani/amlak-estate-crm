import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ACCESS_COOKIE, ACCESS_MAX_AGE, API_URL, REFRESH_COOKIE, REFRESH_MAX_AGE } from './lib/session';

const PROTECTED = ['/admin', '/crm', '/panel'];

function setSessionCookies(response: NextResponse, tokens: { accessToken: string; refreshToken: string }) {
  response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_MAX_AGE,
  });
  response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: REFRESH_MAX_AGE,
  });
}

/**
 * نشست را قبل از رندر صفحات محافظت‌شده تازه می‌کند؛
 * توکن دسترسی منقضی اما refresh معتبر → چرخش خودکار بدون خروج کاربر.
 */
export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const needsAuth = PROTECTED.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (!needsAuth) return NextResponse.next();

  if (request.cookies.get(ACCESS_COOKIE)?.value) return NextResponse.next();

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const refreshResponse = await fetch(`${API_URL}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  }).catch(() => null);

  if (!refreshResponse || !refreshResponse.ok) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  const tokens = (await refreshResponse.json()) as { accessToken: string; refreshToken: string };
  const response = NextResponse.next();
  setSessionCookies(response, tokens);
  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/admin', '/crm/:path*', '/crm', '/panel/:path*', '/panel'],
};
