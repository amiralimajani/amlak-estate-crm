import { requireProfile } from '@/lib/api';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const profile = await requireProfile();

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[var(--brand)] font-display">پروفایل</h1>
          <a href="/panel" className="btn btn-ghost text-xs">← بازگشت</a>
        </div>

        <div className="card p-6 space-y-4">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[var(--brand)] to-[var(--brand-light)] text-2xl font-bold text-white mx-auto">
            {profile.fullName.charAt(0)}
          </div>
          <div className="space-y-3">
            {[
              { label: 'نام و نام خانوادگی', value: profile.fullName },
              { label: 'شماره تماس', value: profile.mobile },
              { label: 'نقش', value: profile.roleTitle },
              { label: 'دفتر', value: profile.office?.name ?? '—' },
            ].map((f) => (
              <div key={f.label} className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-sm text-slate-500">{f.label}</span>
                <span className="text-sm font-medium">{f.value}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-primary w-full mt-4">ویرایش پروفایل</button>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}