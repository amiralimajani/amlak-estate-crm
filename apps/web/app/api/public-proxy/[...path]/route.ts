import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { API_URL } from '@/lib/api';

/**
 * پروکسی عمومی برای عملیات بدون نیاز به ورود (ثبت درخواست خرید، ثبت ملک توسط فروشنده).
 */
async function forward(request: NextRequest, method: 'POST' | 'PATCH' | 'DELETE' | 'GET', path: string[]) {
  const url = new URL(request.url);
  const target = `${API_URL}/api/v1/${path.join('/')}${url.search}`;

  let body: string | undefined;
  if (method !== 'GET' && method !== 'DELETE') {
    body = await request.text();
  }

  const headers: Record<string, string> = {};
  if (body) {
    headers['content-type'] = request.headers.get('content-type') ?? 'application/x-www-form-urlencoded';
  }

  const res = await fetch(target, { method, headers, body }).catch(() => null);
  if (!res) {
    return NextResponse.json({ message: 'سرور در دسترس نیست.' }, { status: 502 });
  }

  const data = await res.text();
  return new NextResponse(data, {
    status: res.status,
    headers: { 'content-type': res.headers.get('content-type') ?? 'application/json' },
  });
}

export async function GET(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  return forward(request, 'GET', path);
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