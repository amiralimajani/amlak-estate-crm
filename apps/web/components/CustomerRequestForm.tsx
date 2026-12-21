'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DEAL_TYPES, PROPERTY_TYPES, type RegionOption } from '@/lib/property';

export function CustomerRequestForm({ regions }: { regions: RegionOption[] }) {
  const router = useRouter();
  const [dealType, setDealType] = useState('sale');
  const [propertyType, setPropertyType] = useState('apartment');
  const [regionId, setRegionId] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [areaMin, setAreaMin] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const num = (value: string) => {
    const cleaned = value.replace(/[^\d]/g, '');
    return cleaned ? Number(cleaned) : null;
  };

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch('/api/proxy/leads/requests', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        fullName: 'ثبت از پنل',
        mobile: '00000000000',
        dealType,
        propertyType,
        regionId: regionId || null,
        budgetMax: dealType === 'sale' ? num(budgetMax) : null,
        rentMax: dealType === 'rent' ? num(budgetMax) : null,
        areaMin: num(areaMin),
        bedrooms: num(bedrooms),
        notes: notes.trim() || null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data?.message ?? 'ثبت درخواست ناموفق بود.');
      return;
    }
    setDone(true);
    setNotes('');
    setBudgetMax('');
    setAreaMin('');
    router.refresh();
  }

  if (done) {
    return (
      <div className="card p-5">
        <p className="text-sm text-emerald-700">
          درخواست شما ثبت شد و در صف بررسی کارشناسان قرار گرفت. کد پیگیری در فهرست زیر آمده است.
        </p>
        <button type="button" className="btn btn-ghost mt-3" onClick={() => setDone(false)}>
          ثبت درخواست دیگر
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-3 p-5 sm:grid-cols-2">
      <label className="block text-xs font-medium">
        نوع معامله
        <select className="input mt-1" value={dealType} onChange={(e) => setDealType(e.target.value)}>
          {DEAL_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-medium">
        نوع ملک
        <select
          className="input mt-1"
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
        >
          {PROPERTY_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-medium">
        منطقه
        <select className="input mt-1" value={regionId} onChange={(e) => setRegionId(e.target.value)}>
          <option value="">همه مناطق</option>
          {regions.map((region) => (
            <option key={region.id} value={region.id}>
              {region.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-medium">
        {dealType === 'rent' ? 'حداکثر اجاره ماهانه (تومان)' : 'حداکثر بودجه (تومان)'}
        <input
          className="input mt-1"
          inputMode="numeric"
          value={budgetMax}
          onChange={(e) => setBudgetMax(e.target.value)}
        />
      </label>
      <label className="block text-xs font-medium">
        حداقل متراژ
        <input
          className="input mt-1"
          inputMode="numeric"
          value={areaMin}
          onChange={(e) => setAreaMin(e.target.value)}
        />
      </label>
      <label className="block text-xs font-medium">
        تعداد خواب
        <input
          className="input mt-1"
          inputMode="numeric"
          value={bedrooms}
          onChange={(e) => setBedrooms(e.target.value)}
        />
      </label>
      <label className="block text-xs font-medium sm:col-span-2">
        توضیحات
        <textarea
          className="input mt-1 min-h-20"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="مثلاً نزدیک مترو، طبقه بالا…"
        />
      </label>
      {error && <p className="sm:col-span-2 rounded-xl bg-red-50 px-4 py-2 text-xs text-red-700">{error}</p>}
      <div className="sm:col-span-2">
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'در حال ثبت…' : 'ثبت درخواست'}
        </button>
      </div>
    </form>
  );
}
