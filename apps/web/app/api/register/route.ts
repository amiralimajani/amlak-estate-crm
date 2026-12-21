import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ACCESS_COOKIE, API_URL, REFRESH_COOKIE } from '@/lib/session';

const ACCESS_MAX_AGE = 15 * 60;
const REFRESH_MAX_AGE = 30 * 24 * 60 * 60;

/** ثبت‌نام مشتری: حساب ساخته می‌شود و کاربر بلافاصله وارد پنل خودش می‌شود */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body?.fullName || !body?.mobile || !body?.password) {
    return NextResponse.json({ message: 'نام، موبایل و رمز عبور الزامی است.' }, { status: 400 });
  }

  const res = await fetch(`${API_URL}/api/v1/public/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null);

  if (!res) {
    return NextResponse.json({ message: 'سرور در دسترس نیست.' }, { status: 502 });
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json(
      { message: data?.message ?? 'ثبت‌نام ناموفق بود.' },
      { status: res.status },
    );
  }

  const response = NextResponse.json({ user: data.user }, { status: 201 });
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
