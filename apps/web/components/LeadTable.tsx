'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  CONTACT_TYPES,
  leadBudgetText,
  leadStatusLabel,
  leadStatusTone,
  leadWhereText,
  qualityLabel,
  qualityTone,
  REQUEST_TYPES,
  SELECTABLE_STATUSES,
  type LeadListItem,
} from '@/lib/lead';
import { formatJalali } from '@/lib/jalali';

export function LeadTable({
  items,
  basePath,
  emptyText = 'لیدی با این فیلترها یافت نشد.',
}: {
  items: LeadListItem[];
  basePath: string;
  emptyText?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function changeStatus(id: string, status: string) {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch(`/api/proxy/leads/${id}/status`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'تغییر وضعیت ناموفق بود.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تغییر وضعیت ناموفق بود.');
    } finally {
      setBusy(null);
    }
  }

  if (items.length === 0) {
    return <div className="card p-8 text-center text-sm text-slate-500">{emptyText}</div>;
  }

  return (
    <div className="space-y-3">
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[1080px] text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-3 py-2 text-right font-medium">کد</th>
              <th className="px-3 py-2 text-right font-medium">مشتری</th>
              <th className="px-3 py-2 text-right font-medium">درخواست</th>
              <th className="px-3 py-2 text-right font-medium">موقعیت / متراژ</th>
              <th className="px-3 py-2 text-right font-medium">بودجه</th>
              <th className="px-3 py-2 text-right font-medium">کیفیت</th>
              <th className="px-3 py-2 text-right font-medium">وضعیت</th>
              <th className="px-3 py-2 text-right font-medium">پیگیری</th>
              <th className="px-3 py-2 text-right font-medium">مشاور</th>
              <th className="px-3 py-2 text-right font-medium">ثبت‌کننده</th>
              <th className="px-3 py-2 text-right font-medium" />
            </tr>
          </thead>
          <tbody>
            {items.map((lead) => (
              <tr key={lead.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                <td dir="ltr" className="px-3 py-2 text-right font-mono text-xs text-slate-500">
                  {lead.code}
                </td>
                <td className="px-3 py-2">
                  <p className="font-medium">{lead.fullName}</p>
                  <p dir="ltr" className="text-right text-[11px] text-slate-500">
                    {lead.mobile}
                  </p>
                </td>
                <td className="px-3 py-2 text-xs text-slate-600">
                  <p>{REQUEST_TYPES.find((item) => item.value === lead.requestType)?.label ?? '—'}</p>
                  <p className="text-slate-400">
                    {CONTACT_TYPES.find((item) => item.value === lead.contactType)?.label ?? '—'}
                  </p>
                </td>
                <td className="px-3 py-2 text-xs text-slate-600">
                  <p>{leadWhereText(lead)}</p>
                  <p className="text-slate-400">{lead.area ? `${lead.area} متر` : '—'}</p>
                </td>
                <td className="px-3 py-2 text-[11px] text-slate-600">{leadBudgetText(lead)}</td>
                <td className="px-3 py-2">
                  <span className={`rounded-lg px-2 py-1 text-[11px] ${qualityTone(lead.quality)}`}>
                    {qualityLabel(lead.quality)}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <span className={`mb-1 inline-block rounded-lg px-2 py-1 text-[11px] ${leadStatusTone(lead.status)}`}>
                    {leadStatusLabel(lead.status)}
                  </span>
                  <select
                    aria-label="تغییر وضعیت"
                    className="w-full rounded-md border border-slate-200 bg-white px-1 py-0.5 text-[11px] text-slate-600"
                    value=""
                    disabled={busy === lead.id}
                    onChange={(event) => {
                      const next = event.target.value;
                      event.target.value = '';
                      if (next) void changeStatus(lead.id, next);
                    }}
                  >
                    <option value="">تغییر وضعیت…</option>
                    {SELECTABLE_STATUSES.filter((status) => status.value !== lead.status).map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2 text-[11px] text-slate-500">
                  {lead.nextFollowUpAt ? formatJalali(lead.nextFollowUpAt) : '—'}
                </td>
                <td className="px-3 py-2 text-xs">
                  {lead.agent ? (
                    <span>
                      {lead.agent.fullName}
                      <span dir="ltr" className="mr-1 font-mono text-[10px] text-slate-400">
                        {lead.agent.employeeCode}
                      </span>
                    </span>
                  ) : (
                    <span className="text-amber-600">بدون مشاور</span>
                  )}
                </td>
                <td className="px-3 py-2 text-[11px] text-slate-500">
                  {lead.createdByName ?? '—'}
                </td>
                <td className="px-3 py-2 text-left">
                  <Link href={`${basePath}/${lead.id}`} className="text-xs text-[var(--brand)] hover:underline">
                    پرونده
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
