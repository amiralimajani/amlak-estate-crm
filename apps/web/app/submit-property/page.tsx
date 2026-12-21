'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

const REGIONS = [
  { id: '5e2d8a5d-16a5-41eb-99cc-9a3562f678a3', name: 'منطقه تست' },
];

export default function SubmitPropertyPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [title, setTitle] = useState('');
  const [dealType, setDealType] = useState('sale');
  const [propertyType, setPropertyType] = useState('residential');
  const [regionId, setRegionId] = useState('');
  const [area, setArea] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [priceTotal, setPriceTotal] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [regions, setRegions] = useState<{ id: string; name: string }[]>([]);

  // Load regions on mount
  useEffect(() => {
    fetch('/api/public-proxy/public/regions')
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setRegions(data); })
      .catch(() => {});
    // Prefill from logged-in member if available
    fetch('/api/proxy/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          if (data.fullName) setFullName(data.fullName);
          if (data.mobile) setMobile(data.mobile);
        }
      })
      .catch(() => {});
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('full_name', fullName);
      form.append('mobile', mobile);
      form.append('title', title);
      form.append('deal_type', dealType);
      form.append('property_type', propertyType);
      form.append('region_id', regionId);
      if (area) form.append('area', area);
      if (bedrooms) form.append('bedrooms', bedrooms);
      if (bathrooms) form.append('bathrooms', bathrooms);
      if (priceTotal) form.append('price_total', priceTotal);
      if (address) form.append('address', address);
      if (description) form.append('description', description);
      const res = await fetch('/api/public-proxy/public/seller-submissions', { method: 'POST', body: form });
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
        <h1 className="text-2xl font-bold text-[var(--brand)]">ثبت ملک برای فروش</h1>
        <p className="mt-1 text-sm text-slate-500">اطلاعات ملک خود را وارد کنید. پس از بررسی توسط مدیریت، با شما تماس گرفته خواهد شد.</p>

        {success ? (
          <div className="mt-6 card p-6 text-center">
            <p className="text-emerald-700 font-semibold">درخواست فروش شما با موفقیت ثبت شد!</p>
            <p className="mt-2 text-sm text-slate-500">پس از بررسی توسط مدیریت، با شما تماس گرفته خواهد شد.</p>
            <Link href="/" className="mt-4 inline-block btn btn-primary">بازگشت به صفحه اصلی</Link>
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
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">عنوان ملک *</label>
              <input className="input w-full" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-1">نوع معامله</label>
                <select className="input w-full" value={dealType} onChange={(e) => setDealType(e.target.value)}>
                  <option value="sale">فروش</option>
                  <option value="rent_full">رهن کامل</option>
                  <option value="rent_mortgage">رهن و اجاره</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">نوع ملک</label>
                <select className="input w-full" value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
                  <option value="residential">مسکونی</option>
                  <option value="commercial">تجاری</option>
                  <option value="office">اداری</option>
                  <option value="villa">ویلایی</option>
                  <option value="land">زمین</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">منطقه *</label>
              <select className="input w-full" value={regionId} onChange={(e) => setRegionId(e.target.value)} required>
                <option value="">انتخاب کنید</option>
                {regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium mb-1">متراژ (متر)</label>
                <input className="input w-full" type="number" value={area} onChange={(e) => setArea(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">خواب</label>
                <input className="input w-full" type="number" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">حمام</label>
                <input className="input w-full" type="number" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">قیمت پیشنهادی (تومان)</label>
              <input className="input w-full" type="number" value={priceTotal} onChange={(e) => setPriceTotal(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">آدرس</label>
              <input className="input w-full" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">توضیحات تکمیلی</label>
              <textarea className="input w-full" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
              {submitting ? 'در حال ثبت…' : 'ثبت درخواست فروش'}
            </button>
          </form>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}