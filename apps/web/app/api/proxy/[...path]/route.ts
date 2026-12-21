import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ACCESS_COOKIE, API_URL } from '@/lib/api';

/**
 * پروکسی امن برای عملیات تغییردهنده از کلاینت.
 * توکن دسترسی در کوکی HttpOnly می‌ماند و هرگز به جاوااسکریپت نمی‌رسد.
 */
async function forward(request: NextRequest, method: 'POST' | 'PATCH' | 'DELETE', path: string[]) {
  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ message: 'نشست منقضی شده است. دوباره وارد شوید.' }, { status: 401 });
  }

  const url = new URL(request.url);
  const target = `${API_URL}/api/v1/${path.join('/')}${url.search}`;
  const body = method === 'DELETE' ? undefined : await request.text();
  const contentType = request.headers.get('content-type') ?? 'application/json';

  const res = await fetch(target, {
    method,
    headers: {
      'content-type': contentType,
      authorization: `Bearer ${token}`,
    },
    body: body || undefined,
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

export async function POST(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  return forward(request, 'POST', path);
}

export async function PATCH(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  return forward(request, 'PATCH', path);
}

export async function DELETE(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  return forward(request, 'DELETE', path);
}
