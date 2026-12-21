'use client';

import Link from 'next/link';
import { useState } from 'react';

export function ApplyForm({ offices }: { offices: { id: string; name: string }[] }) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('تهران');
  const [officeId, setOfficeId] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [experience, setExperience] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch('/api/apply', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        fullName,
        mobile,
        city,
        officeId: officeId || null,
        experienceYears: experienceYears ? Number(experienceYears) : null,
        experience: experience || null,
        message: message || null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data?.message ?? 'ارسال درخواست ناموفق بود.');
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="card p-8 text-center">
        <p className="text-lg font-bold text-emerald-700">درخواست شما ثبت شد</p>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          مدیر پس از بررسی اطلاعات، حساب مشاور شما را می‌سازد و شماره ورود و رمز عبور را به شما
          اعلام می‌کند. از آن پس از صفحه ورود، با همان موبایل و رمز وارد پنل CRM می‌شوید.
        </p>
        <Link href="/login" className="btn btn-ghost mt-4">
          بازگشت به صفحه ورود
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-3 p-6 sm:grid-cols-2">
      <label className="block text-xs font-medium">
        نام و نام خانوادگی *
        <input
          className="input mt-1"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
          minLength={3}
        />
      </label>
      <label className="block text-xs font-medium">
        شماره موبایل *
        <input
          className="input mt-1 text-left"
          dir="ltr"
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          placeholder="09121234567"
          required
        />
      </label>
      <label className="block text-xs font-medium">
        شهر
        <input className="input mt-1" value={city} onChange={(event) => setCity(event.target.value)} />
      </label>
      <label className="block text-xs font-medium">
        دفتر مورد نظر
        <select
          className="input mt-1"
          value={officeId}
          onChange={(event) => setOfficeId(event.target.value)}
        >
          <option value="">تفاوتی ندارد</option>
          {offices.map((office) => (
            <option key={office.id} value={office.id}>
              {office.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-medium">
        سابقه (سال)
        <input
          className="input mt-1"
          inputMode="numeric"
          value={experienceYears}
          onChange={(event) => setExperienceYears(event.target.value)}
        />
      </label>
      <label className="block text-xs font-medium sm:col-span-2">
        سابقه کاری
        <textarea
          className="input mt-1 min-h-20"
          value={experience}
          onChange={(event) => setExperience(event.target.value)}
        />
      </label>
      <label className="block text-xs font-medium sm:col-span-2">
        توضیحات برای مدیر
        <textarea
          className="input mt-1 min-h-20"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>
      {error && <p className="sm:col-span-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
      <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'در حال ارسال…' : 'ارسال درخواست برای مدیر'}
        </button>
        <Link href="/login" className="text-xs text-slate-500 hover:underline">
          قبلاً مشاور بوده‌ام
        </Link>
      </div>
    </form>
  );
}
