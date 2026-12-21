import { requireProfile } from '@/lib/api';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  await requireProfile();

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[var(--brand)] font-display">اعلان‌ها</h1>
          <a href="/panel" className="btn btn-ghost text-xs">← بازگشت</a>
        </div>

        <div className="card p-12 text-center text-slate-500">
          اعلانی یافت نشد.
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}