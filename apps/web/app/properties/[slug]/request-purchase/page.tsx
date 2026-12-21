'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { DEAL_TYPES, PROPERTY_TYPES } from '@/lib/property';

interface PropertyInfo {
  title: string;
  code: string;
  dealType: string;
  propertyType: string;
  area: number | null;
  bedrooms: number | null;
  priceTotal: number | null;
}

export default function RequestPurchasePage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [property, setProperty] = useState<PropertyInfo | null>(null);
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [requestType, setRequestType] = useState('buy');
  const [assetType, setAssetType] = useState('residential');
  const [area, setArea] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [budgetBuy, setBudgetBuy] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch(`/api/public-proxy/public/properties/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setProperty({
            title: data.title,
            code: data.code,
            dealType: data.dealType,
            propertyType: data.propertyType,
            area: data.area ?? null,
            bedrooms: data.bedrooms ?? null,
            priceTotal: data.priceTotal ?? null,
          });
          setAssetType(data.propertyType ?? 'residential');
          if (data.area) setArea(String(data.area));
          if (data.bedrooms) setBedrooms(String(data.bedrooms));
          if (data.priceTotal) setBudgetBuy(String(data.priceTotal));
        }
      })
      .catch(() => {});
    // Prefill from logged-in member
    fetch('/api/proxy/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          if (data.fullName) setFullName(data.fullName);
          if (data.mobile) setMobile(data.mobile);
        }
      })
      .catch(() => {});
  }, [slug]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('full_name', fullName);
      form.append('mobile', mobile);
      if (phone) form.append('phone', phone);
      if (email) form.append('email', email);
      if (requestType) form.append('requestType', requestType);
      if (assetType) form.append('assetType', assetType);
      if (area) form.append('area', area);
      if (bedrooms) form.append('bedrooms', bedrooms);
      if (budgetBuy) form.append('budgetBuy', budgetBuy);
      if (budgetMin) form.append('budgetMin', budgetMin);
      if (budgetMax) form.append('budgetMax', budgetMax);
      if (notes) form.append('notes', notes);
      const res = await fetch(`/api/public-proxy/public/properties/${slug}/purchase-request`, { method: 'POST', body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'ثبت درخواست ناموفق بود.');
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطای ناشناخته');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link href={`/properties/${slug}`} className="text-sm text-[var(--gold)] hover:underline">← بازگشت به ملک</Link>
        <h1 className="mt-4 text-2xl font-bold text-[var(--brand)]">درخواست خرید</h1>
        {property && (
          <p className="mt-1 text-sm text-slate-500">
            فایل: {property.title} ({property.code}) — اطلاعات شما برای مشاور مسئول ارسال می‌شود.
          </p>
        )}

        {success ? (
          <div className="mt-6 card p-6 text-center">
            <p className="text-emerald-700 font-semibold">درخواست شما با موفقیت ثبت شد!</p>
            <p className="mt-2 text-sm text-slate-500">مشاور مسئول به زودی با شما تماس خواهد گرفت.</p>
            <Link href="/properties" className="mt-4 inline-block btn btn-primary">بازگشت به فهرست املاک</Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-1">نام و نام خانوادگی *</label>
                <input className="input w-full" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">شماره تماس *</label>
                <input className="input w-full" value={mobile} onChange={(e) => setMobile(e.target.value)} required dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">تلفن دوم</label>
                <input className="input w-full" value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ایمیل</label>
                <input className="input w-full" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">نوع درخواست</label>
                <select className="input w-full" value={requestType} onChange={(e) => setRequestType(e.target.value)}>
                  <option value="buy">خرید</option>
                  <option value="rent">اجاره</option>
                  <option value="mortgage">رهن</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">نوع ملک</label>
                <select className="input w-full" value={assetType} onChange={(e) => setAssetType(e.target.value)}>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">متراژ (م²)</label>
                <input className="input w-full" inputMode="numeric" value={area} onChange={(e) => setArea(e.target.value.replace(/\D/g, ''))} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">تعداد خواب</label>
                <input className="input w-full" inputMode="numeric" value={bedrooms} onChange={(e) => setBedrooms(e.target.value.replace(/\D/g, ''))} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">بودجه خرید (تومان)</label>
                <input className="input w-full" inputMode="numeric" value={budgetBuy} onChange={(e) => setBudgetBuy(e.target.value.replace(/\D/g, ''))} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">حداقل بودجه (تومان)</label>
                <input className="input w-full" inputMode="numeric" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value.replace(/\D/g, ''))} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">حداکثر بودجه (تومان)</label>
                <input className="input w-full" inputMode="numeric" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value.replace(/\D/g, ''))} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">توضیحات (اختیاری)</label>
                <textarea className="input w-full" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
              {submitting ? 'در حال ثبت…' : 'ثبت درخواست خرید'}
            </button>
          </form>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
