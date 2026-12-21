import Link from 'next/link';
import { redirect } from 'next/navigation';
import { apiGet, can, requireProfile } from '@/lib/api';
import { crmNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { PropertyTable } from '@/components/PropertyTable';
import { STATUS_LABEL, type PropertyListItem } from '@/lib/property';

export const dynamic = 'force-dynamic';

export default async function CrmPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const profile = await requireProfile();
  if (!['AGENT', 'OFFICE_MANAGER', 'SUPER_ADMIN'].includes(profile.role)) redirect('/panel');

  const params = await searchParams;
  const query = new URLSearchParams({ pageSize: '50' });
  if (params.status) query.set('status', params.status);
  if (params.q) query.set('q', params.q);

  const data = await apiGet<{ items: PropertyListItem[]; total: number }>(
    `/properties?${query.toString()}`,
  );

  return (
    <Shell profile={profile} nav={crmNav()} active="/crm/properties">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">فایل‌های من</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {data.total} فایل · ثبت فایل جدید و ارسال برای تأیید مدیر
          </p>
        </div>
        {can(profile, 'properties.manage') && (
          <Link href="/crm/properties/new" className="btn btn-primary">
            ثبت فایل جدید
          </Link>
        )}
      </div>

      <form className="card mb-4 flex flex-wrap items-end gap-2 p-4" method="get">
        <div className="min-w-52 flex-1">
          <label className="mb-1 block text-xs font-medium">جست‌وجو (عنوان یا کد)</label>
          <input name="q" defaultValue={params.q ?? ''} className="input" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">وضعیت</label>
          <select name="status" defaultValue={params.status ?? ''} className="input">
            <option value="">همه</option>
            {Object.entries(STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary" type="submit">
          اعمال
        </button>
        <Link href="/crm/properties" className="btn btn-ghost">
          حذف فیلتر
        </Link>
      </form>

      <PropertyTable items={data.items} basePath="/crm/properties" />
    </Shell>
  );
}
