import Link from 'next/link';
import { apiGet, can, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { PropertyTable } from '@/components/PropertyTable';
import { DEAL_TYPES, PROPERTY_TYPES, STATUS_LABEL, type PropertyListItem } from '@/lib/property';

export const dynamic = 'force-dynamic';

interface SearchParams {
  status?: string;
  dealType?: string;
  propertyType?: string;
  q?: string;
  page?: string;
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const profile = await requireProfile();
  const params = await searchParams;

  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.dealType) query.set('dealType', params.dealType);
  if (params.propertyType) query.set('propertyType', params.propertyType);
  if (params.q) query.set('q', params.q);
  query.set('page', params.page ?? '1');
  query.set('pageSize', '20');

  const data = await apiGet<{ items: PropertyListItem[]; total: number; page: number; pageSize: number }>(
    `/properties?${query.toString()}`,
  );

  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <Shell profile={profile} nav={adminNav('/admin/properties')} active="/admin/properties">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">فایل‌های املاک</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {data.total} فایل · ثبت، تأیید و انتشار فایل‌ها با گردش وضعیت کنترل‌شده
          </p>
        </div>
        {can(profile, 'properties.manage') && (
          <Link href="/admin/properties/new" className="btn btn-primary">
            ثبت فایل جدید
          </Link>
        )}
      </div>

      <form className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5" method="get">
        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-medium">جست‌وجو (عنوان، کد، مشاور)</label>
          <input name="q" defaultValue={params.q ?? ''} className="input" placeholder="مثلاً آپارتمان ولنجک" />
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
        <div>
          <label className="mb-1 block text-xs font-medium">نوع معامله</label>
          <select name="dealType" defaultValue={params.dealType ?? ''} className="input">
            <option value="">همه</option>
            {DEAL_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">نوع ملک</label>
          <select name="propertyType" defaultValue={params.propertyType ?? ''} className="input">
            <option value="">همه</option>
            {PROPERTY_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
          <button className="btn btn-primary" type="submit">
            اعمال فیلتر
          </button>
          <Link href="/admin/properties" className="btn btn-ghost">
            حذف فیلترها
          </Link>
        </div>
      </form>

      <PropertyTable items={data.items} />

      {pages > 1 && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          {Array.from({ length: pages }, (_, index) => index + 1).map((page) => {
            const next = new URLSearchParams(query);
            next.set('page', String(page));
            return (
              <Link
                key={page}
                href={`/admin/properties?${next.toString()}`}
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
