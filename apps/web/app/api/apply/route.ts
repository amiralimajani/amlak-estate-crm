import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { API_URL } from '@/lib/session';

/** فرم عمومی درخواست مشاور شدن (بدون نیاز به ورود) */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body?.fullName || !body?.mobile) {
    return NextResponse.json({ message: 'نام و شماره موبایل الزامی است.' }, { status: 400 });
  }

  const res = await fetch(`${API_URL}/api/v1/public/agent-applications`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null);

  if (!res) {
    return NextResponse.json({ message: 'سرور در دسترس نیست.' }, { status: 502 });
  }

  const data = await res.json().catch(() => ({}));
  return NextResponse.json(data, { status: res.status });
}
