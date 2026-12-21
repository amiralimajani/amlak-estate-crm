'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { money } from '@/lib/property';

interface P {
  id: string;
  slug: string;
  title: string;
  dealType: string;
  propertyType: string;
  region: { name: string } | null;
  area: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  floor: number | null;
  buildYear: number | null;
  priceTotal: number | null;
  deposit: number | null;
  rent: number | null;
  coverUrl: string | null;
}

export default function ComparePage() {
  const [items, setItems] = useState<P[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/public/properties?pageSize=60')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d: { items?: P[] }) => setItems(d.items ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );

  const chosen = selected.map((id) => items.find((p) => p.id === id)).filter(Boolean) as P[];

  const rows: { label: string; get: (p: P) => string }[] = [
    { label: 'عنوان', get: (p) => p.title || '-' },
    { label: 'منطقه', get: (p) => p.region?.name ?? '-' },
    { label: 'نوع واگذاری', get: (p) => p.dealType },
    { label: 'نوع ملک', get: (p) => p.propertyType },
    { label: 'متراژ', get: (p) => (p.area ? `${p.area} م²` : '-') },
    { label: 'خواب', get: (p) => (p.bedrooms ? String(p.bedrooms) : '-') },
    { label: 'سرویس', get: (p) => (p.bathrooms ? String(p.bathrooms) : '-') },
    { label: 'طبقه', get: (p) => (p.floor ? String(p.floor) : '-') },
    { label: 'سال ساخت', get: (p) => (p.buildYear ? String(p.buildYear) : '-') },
    {
      label: 'قیمت',
      get: (p) =>
        p.dealType === 'sale' || p.dealType === 'barter'
          ? `${money(p.priceTotal)} تومان`
          : `رهن ${money(p.deposit)} + اجاره ${money(p.rent)}`,
    },
  ];

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-2xl font-bold text-[var(--brand)] mb-2">مقایسه املاک</h1>
        <p className="text-slate-600 mb-4">تا ۳ فایل را برای مقایسه انتخاب کنید.</p>

        {loading ? (
          <p className="text-slate-500">در حال بارگذاری...</p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-6">
              {items.map((p) => (
                <button
                  key={p.id}
                  onClick={() => toggle(p.id)}
                  className={`card p-3 text-right transition ${selected.includes(p.id) ? 'ring-2 ring-[var(--gold)]' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-16 bg-slate-100 rounded overflow-hidden flex-shrink-0">
                      {p.coverUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.coverUrl} alt={p.title} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate text-[var(--brand)]">{p.title || p.region?.name}</p>
                      <p className="text-xs text-slate-500">{p.region?.name}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {chosen.length > 0 && (
              <div className="overflow-x-auto">
                <table className="data w-full">
                  <thead>
                    <tr>
                      <th>ویژگی</th>
                      {chosen.map((p) => (
                        <th key={p.id}>{p.title || p.region?.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.label}>
                        <td className="font-semibold">{r.label}</td>
                        {chosen.map((p) => (
                          <td key={p.id}>{r.get(p)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <div className="mt-6">
          <Link href="/properties" className="text-sm text-[var(--gold)] hover:underline">← مشاهده همه فایل‌ها</Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}