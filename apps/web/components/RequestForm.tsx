'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DEAL_TYPES, PROPERTY_TYPES, type RegionOption } from '@/lib/property';

export function RequestForm({ regions }: { regions: RegionOption[] }) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [dealType, setDealType] = useState('sale');
  const [propertyType, setPropertyType] = useState('residential');
  const [regionId, setRegionId] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [areaMin, setAreaMin] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ code: string } | null>(null);

  const num = (value: string) => {
    const cleaned = value.replace(/[^\d]/g, '');
    return cleaned ? Number(cleaned) : null;
  };

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch('/api/request', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        fullName,
        mobile,
        dealType,
        propertyType,
        regionId: regionId || null,
        budgetMax: dealType === 'sale' || dealType === 'barter' ? num(budgetMax) : null,
        rentMax: dealType.startsWith('rent') ? num(budgetMax) : null,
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
    setDone({ code: data?.code ?? '' });
  }

  if (done) {
    return (
      <div className="card p-8 text-center">
        <p className="text-lg font-bold text-emerald-700">درخواست شما ثبت شد</p>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          مشاوران ما در اسرع وقت با شما تماس می‌گیرند. کد پیگیری:{' '}
          <span dir="ltr" className="font-mono">{done.code}</span>
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-ghost" onClick={() => setDone(null)}>
            ثبت درخواست دیگر
          </button>
          <Link href="/properties" className="btn btn-primary">
            مشاهده فایل‌ها
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-3 p-6 sm:grid-cols-2">
      <label className="block text-xs font-medium sm:col-span-2">
        نام و نام خانوادگی *
        <input
          className="input mt-1"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          minLength={3}
        />
      </label>
      <label className="block text-xs font-medium sm:col-span-2">
        شماره موبایل *
        <input
          className="input mt-1 text-left"
          dir="ltr"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="09121234567"
          required
        />
      </label>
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
        {dealType.startsWith('rent') ? 'حداکثر اجاره/رهن (تومان)' : 'حداکثر بودجه (تومان)'}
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