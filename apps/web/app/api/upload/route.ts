import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ACCESS_COOKIE, API_URL } from '@/lib/session';

/** بارگذاری رسانه: فایل خام را با توکن HttpOnly به API منتقل می‌کند (فایل ملک یا لید). */
export async function POST(request: NextRequest) {
  const params = new URL(request.url).searchParams;
  const propertyId = params.get('propertyId');
  const leadId = params.get('leadId');

  const target = propertyId
    ? `properties/${propertyId}/media`
    : leadId
      ? `leads/${leadId}/media`
      : null;

  if (!target) {
    return NextResponse.json({ message: 'شناسه فایل یا لید ارسال نشده است.' }, { status: 400 });
  }

  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ message: 'نشست منقضی شده است.' }, { status: 401 });
  }

  const incoming = await request.formData();
  const file = incoming.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ message: 'فایلی انتخاب نشده است.' }, { status: 400 });
  }

  const form = new FormData();
  form.append('file', file, file.name);
  if (incoming.get('isCover')) form.append('isCover', String(incoming.get('isCover')));

  const res = await fetch(`${API_URL}/api/v1/${target}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}` },
    body: form,
  }).catch(() => null);

  if (!res) {
    return NextResponse.json({ message: 'سرور در دسترس نیست.' }, { status: 502 });
  }

  const data = await res.text();
  return new NextResponse(data, {
    status: res.status,
    headers: { 'content-type': res.headers.get('content-type') ?? 'application/json' },
  });
}
