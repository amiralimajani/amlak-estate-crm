import Link from 'next/link';
import { apiGet, requireProfile } from '@/lib/api';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

export default async function FavoritesPage() {
  const profile = await requireProfile();
  // Favorites would come from a favorites endpoint; fallback to empty
  const favorites: any[] = [];

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[var(--brand)] font-display">علاقه‌مندی‌ها</h1>
          <Link href="/panel" className="btn btn-ghost text-xs">← بازگشت به پنل</Link>
        </div>

        {favorites.length === 0 ? (
          <div className="card p-12 text-center text-slate-500">
            هنوز فایلی به علاقه‌مندی‌ها اضافه نکرده‌اید.
            <div className="mt-4">
              <Link href="/properties" className="btn btn-primary text-xs">مشاهده فایل‌ها</Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((f: any) => (
              <Link key={f.id} href={`/properties/${f.slug}`} className="card p-4 hover:border-[var(--gold)] transition">
                <p className="font-medium">{f.title}</p>
                <p className="text-sm text-slate-500 mt-1">{f.region}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      <SiteFooter />
    </main>
  );
}