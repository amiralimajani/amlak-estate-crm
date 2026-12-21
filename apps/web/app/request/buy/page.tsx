import Link from 'next/link';
import { RequestForm } from '@/components/RequestForm';
import type { RegionOption } from '@/lib/property';
import { API_URL } from '@/lib/api';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

async function loadRegions(): Promise<RegionOption[]> {
  const res = await fetch(`${API_URL}/api/v1/public/regions`, { cache: 'no-store' }).catch(() => null);
  if (!res || !res.ok) return [];
  const data = (await res.json()) as { id: string; name: string; neighborhoods?: { id: string; name: string }[] }[];
  return data.map((r) => ({
    id: r.id,
    name: r.name,
    isActive: true,
    neighborhoods: r.neighborhoods ?? [],
  }));
}

export default async function RequestBuyPage() {
  const regions = await loadRegions();

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[var(--brand)] font-display">ثبت درخواست ملک</h1>
          <p className="mt-2 text-slate-500">مشخصات ملک موردنظرتان را وارد کنید تا مشاوران ما با شما تماس بگیرند</p>
        </div>

        <RequestForm regions={regions} />

        <p className="mt-6 text-center text-xs text-slate-500">
          حساب کاربری دارید؟{' '}
          <Link href="/panel" className="text-[var(--brand)] hover:underline">
            ورود به پنل مشتری
          </Link>
        </p>
      </div>

      <SiteFooter />
    </main>
  );
}