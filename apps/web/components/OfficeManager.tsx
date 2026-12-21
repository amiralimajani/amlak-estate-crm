'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export interface OfficeRow {
  id: string;
  code: string;
  name: string;
  address: string | null;
  phone: string | null;
  isActive: boolean;
  agentsCount: number;
}

export function OfficeManager({ offices, canManage }: { offices: OfficeRow[]; canManage: boolean }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onCreate(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/proxy/offices', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code, name, address, phone }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'ثبت دفتر ناموفق بود.');
      setCode('');
      setName('');
      setAddress('');
      setPhone('');
      setShowForm(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت دفتر ناموفق بود.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">{offices.length} دفتر ثبت شده است</p>
        {canManage && (
          <button type="button" className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
            {showForm ? 'بستن فرم' : 'ثبت دفتر جدید'}
          </button>
        )}
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {showForm && canManage && (
        <form onSubmit={onCreate} className="card grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">کد دفتر</label>
            <input className="input" dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">نام دفتر</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">آدرس</label>
            <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">تلفن</label>
            <input className="input" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'در حال ثبت…' : 'ثبت دفتر'}
            </button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="data">
          <thead>
            <tr>
              <th>کد</th>
              <th>نام دفتر</th>
              <th>آدرس</th>
              <th>تلفن</th>
              <th>مشاوران</th>
              <th>وضعیت</th>
            </tr>
          </thead>
          <tbody>
            {offices.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-sm text-[var(--muted)]">
                  دفتری ثبت نشده است.
                </td>
              </tr>
            )}
            {offices.map((office) => (
              <tr key={office.id}>
                <td dir="ltr" className="text-right font-mono text-xs">
                  {office.code}
                </td>
                <td className="font-medium">{office.name}</td>
                <td className="text-slate-500">{office.address ?? '—'}</td>
                <td dir="ltr" className="text-right font-mono text-xs">
                  {office.phone ?? '—'}
                </td>
                <td>{office.agentsCount}</td>
                <td>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs ${
                      office.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {office.isActive ? 'فعال' : 'غیرفعال'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
