import Link from 'next/link';
import { redirect } from 'next/navigation';
import { apiGet, requireProfile } from '@/lib/api';
import { crmNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { formatJalali } from '@/lib/jalali';
import { leadStatusLabel, leadStatusTone, type LeadListItem } from '@/lib/lead';

export const dynamic = 'force-dynamic';

export default async function CrmVisitsPage() {
  const profile = await requireProfile();
  if (!['AGENT', 'OFFICE_MANAGER', 'SUPER_ADMIN'].includes(profile.role)) redirect('/panel');

  const data = await apiGet<{ items: LeadListItem[]; total: number }>(`/leads?pageSize=100`);

  const items = [...(data.items ?? [])].sort((a, b) => {
    const va = a.visitScheduledAt ? new Date(a.visitScheduledAt).getTime() : Infinity;
    const vb = b.visitScheduledAt ? new Date(b.visitScheduledAt).getTime() : Infinity;
    return va - vb;
  });

  return (
    <Shell profile={profile} nav={crmNav()} active="/crm/visits">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">تقویم بازدیدها</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {items.length} لید · بازدیدهای برنامه‌ریزی‌شده و وضعیت
          </p>
        </div>
        <Link href="/crm/leads" className="btn btn-ghost">
          فهرست لیدها
        </Link>
      </div>

      <div className="space-y-3">
        {items.map((lead) => (
          <div key={lead.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span dir="ltr" className="font-mono text-xs text-slate-500">
                  {lead.code}
                </span>
                <span className="font-medium">{lead.fullName}</span>
                <span className={`rounded-lg px-2 py-0.5 text-[11px] ${leadStatusTone(lead.status)}`}>
                  {leadStatusLabel(lead.status)}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {lead.requestType ? lead.requestType : '—'}
                {lead.regionNumber ? ` · منطقه ${lead.regionNumber}` : ''}
                {lead.neighborhoodText ? ` · ${lead.neighborhoodText}` : ''}
                {lead.area ? ` · ${lead.area} متر` : ''}
              </p>
              {lead.agent && (
                <p className="mt-1 text-[11px] text-slate-400">
                  مشاور: {lead.agent.fullName} ({lead.agent.employeeCode})
                </p>
              )}
            </div>
            <div className="text-left">
              <p className="text-[11px] text-slate-400">تاریخ بازدید</p>
              <p className="mt-0.5 text-sm font-medium">
                {lead.visitScheduledAt ? formatJalali(lead.visitScheduledAt) : '—'}
              </p>
            </div>
            <Link href={`/crm/leads/${lead.id}`} className="text-xs text-[var(--brand)] hover:underline">
              پرونده
            </Link>
          </div>
        ))}
        {items.length === 0 && (
          <div className="card p-8 text-center text-sm text-slate-500">لیدی یافت نشد.</div>
        )}
      </div>
    </Shell>
  );
}
