'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface Application {
  id: string;
  fullName: string;
  mobile: string;
  city: string;
  office: { id: string; name: string } | null;
  experienceYears: number | null;
  experience: string | null;
  message: string | null;
  status: string;
  reviewNote: string | null;
  reviewedByName: string | null;
  createdAt: string;
}

const TABS = [
  { value: 'pending', label: 'در انتظار بررسی' },
  { value: 'approved', label: 'تأییدشده' },
  { value: 'rejected', label: 'ردشده' },
];

const STATUS_LABEL: Record<string, string> = {
  pending: 'در انتظار',
  approved: 'تأییدشده',
  rejected: 'ردشده',
};

export function ApplicationQueue({
  applications,
  counts,
  offices,
  canManage,
  defaultOfficeId,
}: {
  applications: Application[];
  counts: Record<string, number>;
  offices: { id: string; name: string }[];
  canManage: boolean;
  defaultOfficeId?: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState('pending');
  const [openId, setOpenId] = useState<string | null>(null);
  const [officeId, setOfficeId] = useState(defaultOfficeId ?? offices[0]?.id ?? '');
  const [password, setPassword] = useState('');
  const [reviewNote, setReviewNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const rows = applications.filter((item) => item.status === tab);

  async function post(path: string, body: unknown) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/proxy/agent-applications/${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'عملیات ناموفق بود.');
      setResult(
        path.endsWith('approve')
          ? `حساب مشاور ساخته شد: ${data.employeeCode} — از این پس با همین موبایل و رمز وارد می‌شود.`
          : 'درخواست رد شد.',
      );
      setOpenId(null);
      setPassword('');
      setReviewNote('');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'عملیات ناموفق بود.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setTab(item.value)}
            className={`rounded-xl px-3 py-1.5 text-xs ${
              tab === item.value ? 'bg-[var(--brand)] text-white' : 'bg-white text-slate-600'
            }`}
          >
            {item.label} ({counts[item.value] ?? 0})
          </button>
        ))}
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {result && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{result}</p>}

      {rows.length === 0 && (
        <div className="card p-8 text-center text-sm text-slate-500">
          درخواستی در این وضعیت وجود ندارد.
        </div>
      )}

      {rows.map((item) => (
        <section key={item.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold">{item.fullName}</p>
              <p dir="ltr" className="mt-0.5 text-right font-mono text-xs text-slate-500">
                {item.mobile}
              </p>
            </div>
            <span
              className={`rounded-lg px-2 py-1 text-[11px] ${
                item.status === 'pending'
                  ? 'bg-amber-50 text-amber-700'
                  : item.status === 'approved'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
              }`}
            >
              {STATUS_LABEL[item.status] ?? item.status}
            </span>
          </div>

          <div className="mt-2 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
            <p>شهر: {item.city}</p>
            <p>سابقه: {item.experienceYears ? `${item.experienceYears} سال` : '—'}</p>
            <p>دفتر پیشنهادی متقاضی: {item.office?.name ?? '—'}</p>
            <p>تاریخ ثبت: {new Date(item.createdAt).toLocaleDateString('fa-IR')}</p>
          </div>
          {item.experience && <p className="mt-2 text-xs text-slate-600">سابقه: {item.experience}</p>}
          {item.message && <p className="mt-1 text-xs text-slate-500">یادداشت: {item.message}</p>}
          {item.status !== 'pending' && (
            <p className="mt-2 text-[11px] text-slate-400">
              بررسی توسط {item.reviewedByName ?? '—'}
              {item.reviewNote ? ` · ${item.reviewNote}` : ''}
            </p>
          )}

          {canManage && item.status === 'pending' && (
            <div className="mt-3">
              {openId === item.id ? (
                <div className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
                  <label className="block text-xs font-medium">
                    دفتر
                    <select
                      className="input mt-1"
                      value={officeId}
                      onChange={(event) => setOfficeId(event.target.value)}
                    >
                      {offices.map((office) => (
                        <option key={office.id} value={office.id}>
                          {office.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-medium">
                    رمز عبور مشاور (حداقل ۸ کاراکتر)
                    <div className="flex gap-1">
                      <input
                        className="input mt-1 text-left"
                        dir="ltr"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Agent@12345"
                      />
                      <button
                        type="button"
                        className="btn btn-ghost mt-1 !px-2 !text-[11px]"
                        onClick={() => setPassword(`Ag@${Math.floor(100000 + Math.random() * 899999)}`)}
                      >
                        تولید
                      </button>
                    </div>
                  </label>
                  <label className="block text-xs font-medium sm:col-span-2">
                    یادداشت بررسی
                    <input
                      className="input mt-1"
                      value={reviewNote}
                      onChange={(event) => setReviewNote(event.target.value)}
                    />
                  </label>
                  <div className="flex gap-2 sm:col-span-2">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={busy || password.length < 8 || !officeId}
                      onClick={() =>
                        post(`${item.id}/approve`, {
                          officeId,
                          password,
                          reviewNote: reviewNote || null,
                        })
                      }
                    >
                      تأیید و ساخت حساب مشاور
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={busy}
                      onClick={() => post(`${item.id}/reject`, { reviewNote: reviewNote || null })}
                    >
                      رد درخواست
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setOpenId(null);
                        setPassword('');
                      }}
                    >
                      انصراف
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setOpenId(item.id);
                    setOfficeId(item.office?.id ?? defaultOfficeId ?? offices[0]?.id ?? '');
                  }}
                >
                  بررسی و تأیید
                </button>
              )}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
