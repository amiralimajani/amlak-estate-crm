'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  dealLabel,
  money,
  STATUS_LABEL,
  STATUS_TONE,
  typeLabel,
  type PropertyListItem,
} from '@/lib/property';

export function PropertyTable({ items, basePath = '/admin/properties' }: { items: PropertyListItem[]; basePath?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(id: string, path: string, body?: unknown) {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch(`/api/proxy/properties/${id}/${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'عملیات ناموفق بود.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'عملیات ناموفق بود.');
    } finally {
      setBusy(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="card p-10 text-center text-sm text-[var(--muted)]">
        فایلی با این فیلترها پیدا نشد.
        <div className="mt-4">
          <Link href={`${basePath}/new`} className="btn btn-primary">
            ثبت فایل جدید
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="card overflow-x-auto">
        <table className="data">
          <thead>
            <tr>
              <th>کد</th>
              <th>عنوان</th>
              <th>نوع</th>
              <th>منطقه</th>
              <th>متراژ</th>
              <th>قیمت</th>
              <th>وضعیت</th>
              <th>اقدام</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td dir="ltr" className="text-right font-mono text-xs">
                  {item.code}
                </td>
                <td>
                  <Link href={`${basePath}/${item.id}`} className="font-medium hover:underline">
                    {item.title}
                  </Link>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {item.mediaCount} رسانه · {item.createdByName ?? '—'}
                  </div>
                </td>
                <td className="whitespace-nowrap text-xs">
                  {dealLabel(item.dealType)} / {typeLabel(item.propertyType)}
                </td>
                <td className="text-xs">{item.region?.name ?? '—'}</td>
                <td className="text-xs">{item.area ? `${money(item.area)} متر` : '—'}</td>
                <td className="text-xs">
                  {item.priceTotal
                    ? `${money(item.priceTotal)} تومان`
                    : item.deposit
                      ? `رهن ${money(item.deposit)}`
                      : '—'}
                </td>
                <td>
                  <span className={`whitespace-nowrap rounded-md px-2 py-0.5 text-xs ${STATUS_TONE[item.status] ?? 'bg-slate-100'}`}>
                    {STATUS_LABEL[item.status] ?? item.status}
                  </span>
                </td>
                <td>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {item.status === 'draft' && item.canEdit && (
                      <button
                        className="text-[var(--brand)] hover:underline"
                        disabled={busy === item.id}
                        onClick={() => act(item.id, 'submit')}
                      >
                        ارسال برای تأیید
                      </button>
                    )}
                    {item.canApprove && (
                      <>
                        <button
                          className="text-emerald-700 hover:underline"
                          disabled={busy === item.id}
                          onClick={() => act(item.id, 'approve')}
                        >
                          تأیید و انتشار
                        </button>
                        <button
                          className="text-rose-600 hover:underline"
                          disabled={busy === item.id}
                          onClick={() => act(item.id, 'reject', { reason: 'نیازمند اصلاح' })}
                        >
                          برگشت
                        </button>
                      </>
                    )}
                    <Link href={`${basePath}/${item.id}`} className="text-slate-500 hover:underline">
                      جزئیات
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
