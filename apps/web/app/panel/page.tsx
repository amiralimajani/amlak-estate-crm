import Link from 'next/link';
import { apiGet, requireProfile } from '@/lib/api';
import { LogoutButton } from '@/components/LogoutButton';
import { CustomerRequestForm } from '@/components/CustomerRequestForm';
import { leadStatusLabel, leadStatusTone, type LeadListItem } from '@/lib/lead';
import type { RegionOption } from '@/lib/property';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

export default async function CustomerPanelPage() {
  const profile = await requireProfile();
  const [requests, regions] = await Promise.all([
    apiGet<LeadListItem[]>('/leads/mine'),
    apiGet<RegionOption[]>('/public/regions'),
  ]);

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Welcome card */}
        <div className="card p-6 mb-6 bg-gradient-to-br from-[var(--brand)] to-[var(--brand-light)] text-white">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold font-display">سلام {profile.fullName} 👋</h1>
              <p className="mt-1 text-sm text-white/80">به پنل مشتریان خوش آمدید</p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/" className="btn btn-ghost text-xs">صفحه اصلی</Link>
              <LogoutButton />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'درخواست‌های ثبت‌شده', value: requests.length },
            { label: 'در حال بررسی', value: requests.filter((r) => r.status === 'new' || r.status === 'contacted').length },
            { label: 'بازدید شده', value: requests.filter((r) => r.status === 'visited').length },
            { label: 'قرارداد', value: requests.filter((r) => r.status === 'contract').length },
          ].map((s) => (
            <div key={s.label} className="card p-4 text-center">
              <p className="text-2xl font-bold text-[var(--gold)]">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* New request form */}
        <section className="card p-6 mb-6">
          <h2 className="text-lg font-bold text-[var(--brand)] mb-4">ثبت درخواست ملک (خرید/اجاره)</h2>
          <CustomerRequestForm regions={regions} />
        </section>

        {/* Sell property */}
        <section className="card p-6 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[var(--brand)]">فروش یا اجاره ملک خود</h2>
            <p className="mt-1 text-sm text-slate-500">ملک خود را ثبت کنید؛ پس از بررسی مدیریت و واگذاری به مشاور، در سایت منتشر می‌شود.</p>
          </div>
          <Link href="/submit-property" className="btn btn-primary">ثبت ملک برای فروش/اجاره</Link>
        </section>

        {/* Requests list */}
        <section>
          <h2 className="text-lg font-bold text-[var(--brand)] mb-4">درخواست‌های من ({requests.length})</h2>
          <div className="space-y-3">
            {requests.map((request) => (
              <div key={request.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-medium">
                    {request.dealType === 'rent' ? 'اجاره' : 'خرید'} · {request.propertyType ?? '—'}
                    {request.region ? ` · ${request.region.name}` : ''}
                  </p>
                  <p dir="ltr" className="mt-1 text-right font-mono text-[11px] text-slate-500">
                    {request.code}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    ثبت: {new Date(request.createdAt).toLocaleDateString('fa-IR')}
                    {request.agent ? ` · مشاور: ${request.agent.fullName}` : ''}
                  </p>
                </div>
                <span className={`rounded-lg px-2 py-1 text-[11px] ${leadStatusTone(request.status)}`}>
                  {leadStatusLabel(request.status)}
                </span>
              </div>
            ))}
            {requests.length === 0 && (
              <div className="card p-6 text-center text-sm text-slate-500">
                هنوز درخواستی ثبت نکرده‌اید؛ اولین درخواست خود را از فرم بالا ثبت کنید.
              </div>
            )}
          </div>
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}