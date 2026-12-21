import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ACCESS_COOKIE, ACCESS_MAX_AGE, API_URL, REFRESH_COOKIE, REFRESH_MAX_AGE } from '@/lib/session';

/** تعیین رمز مشاور با لینک دعوت و ورود خودکار */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { token?: string; password?: string };
  if (!body.token || !body.password) {
    return NextResponse.json({ message: 'اطلاعات ناقص است.' }, { status: 400 });
  }

  const res = await fetch(`${API_URL}/api/v1/auth/invite/accept`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token: body.token, password: body.password }),
  }).catch(() => null);

  if (!res) {
    return NextResponse.json({ message: 'سرور در دسترس نیست.' }, { status: 502 });
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json({ message: data?.message ?? 'لینک دعوت معتبر نیست.' }, { status: res.status });
  }

  const response = NextResponse.json({ user: data.user });
  response.cookies.set(ACCESS_COOKIE, data.accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_MAX_AGE,
  });
  response.cookies.set(REFRESH_COOKIE, data.refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: REFRESH_MAX_AGE,
  });
  return response;
}
