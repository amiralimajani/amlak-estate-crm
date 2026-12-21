'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { AmenityOption, RegionOption } from '@/lib/property';

export function CatalogSettings({
  regions,
  amenities,
  canManage,
}: {
  regions: RegionOption[];
  amenities: AmenityOption[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [regionName, setRegionName] = useState('');
  const [hoodRegionId, setHoodRegionId] = useState(regions[0]?.id ?? '');
  const [hoodName, setHoodName] = useState('');
  const [amenityTitle, setAmenityTitle] = useState('');
  const [amenityKey, setAmenityKey] = useState('');

  async function post(path: string, body: unknown) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/proxy/${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'عملیات ناموفق بود.');
      router.refresh();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'عملیات ناموفق بود.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {!canManage && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
          فقط مدیر کل می‌تواند کاتالوگ مناطق و امکانات را تغییر دهد؛ این صفحه برای شما فقط نمایشی است.
        </p>
      )}

      <section className="card p-5">
        <h2 className="text-sm font-semibold">مناطق و محله‌ها</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {regions.map((region) => (
            <div key={region.id} className="rounded-xl border border-slate-200 p-3">
              <p className="text-sm font-medium">{region.name}</p>
              <p className="mt-1 text-[11px] text-slate-400">{region.neighborhoods.length} محله</p>
              <ul className="mt-2 space-y-0.5 text-xs text-slate-600">
                {region.neighborhoods.map((item) => (
                  <li key={item.id}>{item.name}</li>
                ))}
                {region.neighborhoods.length === 0 && <li className="text-slate-400">—</li>}
              </ul>
            </div>
          ))}
        </div>

        {canManage && (
          <div className="mt-4 space-y-3">
            <form
              className="flex flex-wrap items-end gap-2"
              onSubmit={async (event) => {
                event.preventDefault();
                if (await post('regions', { name: regionName, city: 'تهران' })) setRegionName('');
              }}
            >
              <div>
                <label className="mb-1 block text-xs font-medium">منطقه جدید</label>
                <input
                  className="input"
                  value={regionName}
                  onChange={(event) => setRegionName(event.target.value)}
                  placeholder="مثلاً منطقه ۳"
                  required
                />
              </div>
              <button className="btn btn-ghost" disabled={busy}>
                افزودن منطقه
              </button>
            </form>

            <form
              className="flex flex-wrap items-end gap-2"
              onSubmit={async (event) => {
                event.preventDefault();
                if (await post('neighborhoods', { regionId: hoodRegionId, name: hoodName })) setHoodName('');
              }}
            >
              <div>
                <label className="mb-1 block text-xs font-medium">منطقه</label>
                <select
                  className="input"
                  value={hoodRegionId}
                  onChange={(event) => setHoodRegionId(event.target.value)}
                >
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">محله جدید</label>
                <input
                  className="input"
                  value={hoodName}
                  onChange={(event) => setHoodName(event.target.value)}
                  required
                />
              </div>
              <button className="btn btn-ghost" disabled={busy || !hoodRegionId}>
                افزودن محله
              </button>
            </form>
          </div>
        )}
      </section>

      <section className="card p-5">
        <h2 className="text-sm font-semibold">امکانات ملک</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {amenities.map((amenity) => (
            <span key={amenity.id} className="rounded-lg bg-slate-100 px-2 py-1 text-slate-600">
              {amenity.title}
            </span>
          ))}
        </div>

        {canManage && (
          <form
            className="mt-4 flex flex-wrap items-end gap-2"
            onSubmit={async (event) => {
              event.preventDefault();
              const ok = await post('amenities', {
                key: amenityKey || amenityTitle.replace(/\s+/g, '_'),
                title: amenityTitle,
                group: 'extra',
              });
              if (ok) {
                setAmenityTitle('');
                setAmenityKey('');
              }
            }}
          >
            <div>
              <label className="mb-1 block text-xs font-medium">عنوان امکانات</label>
              <input
                className="input"
                value={amenityTitle}
                onChange={(event) => setAmenityTitle(event.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">کلید (لاتین)</label>
              <input
                className="input text-left"
                dir="ltr"
                value={amenityKey}
                onChange={(event) => setAmenityKey(event.target.value)}
                placeholder="optional_key"
              />
            </div>
            <button className="btn btn-ghost" disabled={busy}>
              افزودن امکانات
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
