import Link from 'next/link';
import { redirect } from 'next/navigation';
import { apiGet, can, requireProfile } from '@/lib/api';
import { crmNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { LeadTable } from '@/components/LeadTable';
import { SELECTABLE_STATUSES, type LeadListItem } from '@/lib/lead';

export const dynamic = 'force-dynamic';

export default async function CrmLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const profile = await requireProfile();
  if (!['AGENT', 'OFFICE_MANAGER', 'SUPER_ADMIN'].includes(profile.role)) redirect('/panel');

  const params = await searchParams;
  const query = new URLSearchParams({ pageSize: '50' });
  if (params.status) query.set('status', params.status);

  const data = await apiGet<{
    items: LeadListItem[];
    total: number;
    statusCounts: Record<string, number>;
  }>(`/leads?${query.toString()}`);

  return (
    <Shell profile={profile} nav={crmNav()} active="/crm/leads">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">لیدهای من</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {data.total} لید در پرونده شما · پیگیری و تغییر وضعیت
          </p>
        </div>
        {can(profile, 'leads.manage') && (
          <Link href="/crm/leads/new" className="btn btn-primary">
            ثبت لید جدید
          </Link>
        )}
      </div>

      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        <Link
          href="/crm/leads"
          className={`rounded-xl px-3 py-1.5 ${
            !params.status ? 'bg-[var(--brand)] text-white' : 'bg-white text-slate-600'
          }`}
        >
          همه ({data.total})
        </Link>
        {SELECTABLE_STATUSES.map((status) => (
          <Link
            key={status.value}
            href={`/crm/leads?status=${status.value}`}
            className={`rounded-xl px-3 py-1.5 ${
              params.status === status.value ? 'bg-[var(--brand)] text-white' : 'bg-white text-slate-600'
            }`}
          >
            {status.label} ({data.statusCounts[status.value] ?? 0})
          </Link>
        ))}
      </div>

      <LeadTable items={data.items} basePath="/crm/leads" emptyText="هنوز لیدی به شما تخصیص نیافته است." />
    </Shell>
  );
}
