import Link from 'next/link';
import { apiGet, can, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { LeadTable } from '@/components/LeadTable';
import { SELECTABLE_STATUSES, type LeadListItem } from '@/lib/lead';

export const dynamic = 'force-dynamic';

interface SearchParams {
  status?: string;
  q?: string;
  page?: string;
  agentId?: string;
}

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const profile = await requireProfile();
  const params = await searchParams;

  let agentName: string | null = null;
  if (params.agentId) {
    try {
      const agents = await apiGet<{ id: string; fullName?: string; user?: { fullName: string } }[]>(
        '/agents?includeInactive=true',
      );
      const found = agents.find((a) => a.id === params.agentId);
      agentName = (found as any)?.fullName ?? (found as any)?.user?.fullName ?? null;
    } catch {
      agentName = null;
    }
  }

  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.q) query.set('q', params.q);
  if (params.agentId) query.set('agentId', params.agentId);
  query.set('page', params.page ?? '1');
  query.set('pageSize', '20');

  const data = await apiGet<{
    items: LeadListItem[];
    total: number;
    page: number;
    pageSize: number;
    statusCounts: Record<string, number>;
  }>(`/leads?${query.toString()}`);

  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <Shell profile={profile} nav={adminNav('/admin/leads')} active="/admin/leads">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">
            {params.agentId ? `لیدهای مشاور${agentName ? `: ${agentName}` : ''}` : 'لیدها و درخواست‌های مشتریان'}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {data.total} لید · ثبت، تخصیص به مشاور، پیگیری و گردش وضعیت
            {params.agentId && (
              <span className="mr-2">
                · <Link href="/admin/leads" className="text-[var(--brand)] hover:underline">نمایش همه مشاوران</Link>
              </span>
            )}
          </p>
        </div>
        {can(profile, 'leads.manage') && (
          <Link href="/admin/leads/new" className="btn btn-primary">
            ثبت لید جدید
          </Link>
        )}
      </div>

      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        <Link
          href={params.agentId ? `/admin/leads?agentId=${params.agentId}` : '/admin/leads'}
          className={`rounded-xl px-3 py-1.5 ${
            !params.status ? 'bg-[var(--brand)] text-white' : 'bg-white text-slate-600'
          }`}
        >
          همه ({data.total})
        </Link>
        {SELECTABLE_STATUSES.map((status) => {
          const sp = new URLSearchParams();
          sp.set('status', status.value);
          if (params.agentId) sp.set('agentId', params.agentId);
          return (
            <Link
              key={status.value}
              href={`/admin/leads?${sp.toString()}`}
              className={`rounded-xl px-3 py-1.5 ${
                params.status === status.value ? 'bg-[var(--brand)] text-white' : 'bg-white text-slate-600'
              }`}
            >
              {status.label} ({data.statusCounts[status.value] ?? 0})
            </Link>
          );
        })}
      </div>

      <form className="card mb-4 flex flex-wrap items-end gap-2 p-4" method="get">
        {params.status && <input type="hidden" name="status" value={params.status} />}
        {params.agentId && <input type="hidden" name="agentId" value={params.agentId} />}
        <div className="min-w-56 flex-1">
          <label className="mb-1 block text-xs font-medium">جست‌وجو (نام، موبایل، کد)</label>
          <input name="q" defaultValue={params.q ?? ''} className="input" placeholder="مثلاً ۰۹۱۲…" />
        </div>
        <button className="btn btn-primary" type="submit">
          جست‌وجو
        </button>
        <Link href={params.agentId ? `/admin/leads?agentId=${params.agentId}` : '/admin/leads'} className="btn btn-ghost">
          حذف فیلتر
        </Link>
      </form>

      <LeadTable items={data.items} basePath="/admin/leads" />

      {pages > 1 && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          {Array.from({ length: pages }, (_, index) => index + 1).map((page) => {
            const next = new URLSearchParams(query);
            next.set('page', String(page));
            return (
              <Link
                key={page}
                href={`/admin/leads?${next.toString()}`}
                className={`rounded-lg px-3 py-1 ${
                  page === data.page ? 'bg-[var(--brand)] text-white' : 'bg-white text-slate-600'
                }`}
              >
                {page}
              </Link>
            );
          })}
        </div>
      )}
    </Shell>
  );
}
