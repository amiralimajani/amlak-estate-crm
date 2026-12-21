'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { JalaliDatePicker } from './JalaliDatePicker';
import { formatJalali } from '@/lib/jalali';
import {
  ACTIVITY_TYPES,
  ASSET_TYPES,
  CONTACT_TYPES,
  ENTRY_TYPES,
  FILE_SUPPLIERS,
  LEAD_QUALITIES,
  leadStatusLabel,
  leadStatusTone,
  LOSS_REASONS,
  NEXT_ACTIONS,
  REQUEST_TYPES,
  showsBuy,
  showsDeposit,
  showsRent,
  sourceLabel,
  type LeadDetail,
} from '@/lib/lead';

const money = (value: number | null) =>
  value ? `${value.toLocaleString('fa-IR')} تومان` : '—';

export function LeadWorkspace({
  lead,
  agents,
  canAssign,
  basePath,
}: {
  lead: LeadDetail;
  agents?: { id: string; fullName: string; employeeCode: string }[];
  canAssign: boolean;
  basePath: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  // پیگیری
  const [activityType, setActivityType] = useState('call');
  const [note, setNote] = useState('');
  const [nextAction, setNextAction] = useState(lead.nextAction ?? '');
  const [followUp, setFollowUp] = useState(lead.nextFollowUpAt ? lead.nextFollowUpAt.slice(0, 10) : '');
  const [visitDate, setVisitDate] = useState(lead.visitScheduledAt ? lead.visitScheduledAt.slice(0, 10) : '');
  const [lastResult, setLastResult] = useState(lead.lastResult ?? '');
  const [lossReason, setLossReason] = useState(lead.lossReason ?? '');
  const [lossNote, setLossNote] = useState(lead.lossNote ?? '');
  const [notes, setNotes] = useState(lead.notes ?? '');
  const [agentId, setAgentId] = useState(lead.agent?.id ?? '');

  // ویرایش مشخصات
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({
    fullName: lead.fullName,
    mobile: lead.mobile,
    phone: lead.phone ?? '',
    contactType: lead.contactType ?? 'tenant',
    requestType: lead.requestType ?? 'full_rent',
    assetType: lead.assetType ?? 'residential',
    regionNumber: lead.regionNumber ?? '',
    neighborhoodText: lead.neighborhoodText ?? '',
    area: lead.area ? String(lead.area) : '',
    bedrooms: lead.bedrooms ? String(lead.bedrooms) : '',
    budgetDeposit: lead.budgetDeposit ? String(lead.budgetDeposit) : '',
    budgetRent: lead.budgetRent ? String(lead.budgetRent) : '',
    budgetBuy: lead.budgetBuy ? String(lead.budgetBuy) : '',
    quality: lead.quality ?? 'b',
    supplier: lead.supplier ?? 'owner',
    entryType: lead.entryType ?? 'specific',
    propertyCode: lead.propertyCode ?? '',
  });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function send(path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) {
    setBusy(true);
    setError(null);
    setSaved(null);
    try {
      const res = await fetch(`/api/proxy/${path}`, {
        method,
        headers: { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'عملیات ناموفق بود.');
      setSaved('ذخیره شد.');
      router.refresh();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'عملیات ناموفق بود.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  const num = (value: string) => (value.replace(/\D/g, '') ? Number(value.replace(/\D/g, '')) : null);

  async function onUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.append('file', file);
        const res = await fetch(`/api/upload?leadId=${lead.id}`, { method: 'POST', body: form });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.message ?? 'بارگذاری تصویر ناموفق بود.');
        }
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'بارگذاری تصویر ناموفق بود.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {saved && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-700">{saved}</p>}

      <div className="grid gap-4 lg:grid-cols-3">
        {/* ستون اصلی */}
        <div className="space-y-4 lg:col-span-2">
          <section className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">مشخصات درخواست</h2>
              <button type="button" className="btn btn-ghost !py-1 !text-xs" onClick={() => setEdit((v) => !v)}>
                {edit ? 'بستن ویرایش' : 'ویرایش اطلاعات'}
              </button>
            </div>

            {!edit ? (
              <dl className="mt-3 grid gap-x-6 gap-y-2 text-xs text-slate-600 sm:grid-cols-2">
                <Row label="نوع مخاطب" value={CONTACT_TYPES.find((i) => i.value === lead.contactType)?.label} />
                <Row label="نوع درخواست" value={REQUEST_TYPES.find((i) => i.value === lead.requestType)?.label} />
                <Row label="نوع ملک" value={ASSET_TYPES.find((i) => i.value === lead.assetType)?.label} />
                <Row label="منطقه" value={lead.regionNumber ? `منطقه ${lead.regionNumber}` : null} />
                <Row label="محله" value={lead.neighborhoodText || lead.neighborhood?.name} />
                <Row label="متراژ" value={lead.area ? `${lead.area} متر` : null} />
                <Row label="تعداد خواب" value={lead.bedrooms ? String(lead.bedrooms) : null} />
                <Row label="بودجه رهن" value={money(lead.budgetDeposit)} />
                <Row label="بودجه اجاره" value={money(lead.budgetRent)} />
                <Row label="بودجه خرید" value={money(lead.budgetBuy)} />
                <Row label="منبع" value={sourceLabel(lead.source, lead.sourceDetail)} />
                <Row label="تأمین‌کننده فایل" value={FILE_SUPPLIERS.find((i) => i.value === lead.supplier)?.label} />
                <Row label="نوع ورود" value={ENTRY_TYPES.find((i) => i.value === lead.entryType)?.label} />
                <Row label="کد فایل مرتبط" value={lead.propertyCode} mono />
                <Row label="کیفیت لید" value={LEAD_QUALITIES.find((i) => i.value === lead.quality)?.label} />
                <Row label="دفتر پیگیری" value={lead.office?.name} />
                <Row label="تاریخ ثبت" value={formatJalali(lead.createdAt)} />
                <Row label="ثبت‌کننده" value={lead.createdByName} />
                <Row label="تاریخ بازدید" value={lead.visitScheduledAt ? formatJalali(lead.visitScheduledAt) : null} />
              </dl>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Input label="نام مشتری" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} />
                <Input
                  label="شماره تماس"
                  value={form.mobile}
                  dir="ltr"
                  onChange={(v) => setForm({ ...form, mobile: v.replace(/\D/g, '') })}
                />
                <Input label="تلفن دوم" value={form.phone} dir="ltr" onChange={(v) => setForm({ ...form, phone: v })} />
                <Select
                  label="نوع مخاطب"
                  value={form.contactType}
                  options={CONTACT_TYPES}
                  onChange={(v) => setForm({ ...form, contactType: v })}
                />
                <Select
                  label="نوع درخواست"
                  value={form.requestType}
                  options={REQUEST_TYPES}
                  onChange={(v) => setForm({ ...form, requestType: v })}
                />
                <Select
                  label="نوع ملک"
                  value={form.assetType}
                  options={ASSET_TYPES}
                  onChange={(v) => setForm({ ...form, assetType: v })}
                />
                <Input
                  label="منطقه (عدد)"
                  value={form.regionNumber}
                  onChange={(v) => setForm({ ...form, regionNumber: v.replace(/\D/g, '') })}
                />
                <Input label="محله" value={form.neighborhoodText} onChange={(v) => setForm({ ...form, neighborhoodText: v })} />
                <Input label="متراژ" value={form.area} onChange={(v) => setForm({ ...form, area: v.replace(/\D/g, '') })} />
                <Input
                  label="تعداد خواب"
                  value={form.bedrooms}
                  onChange={(v) => setForm({ ...form, bedrooms: v.replace(/\D/g, '') })}
                />
                {showsDeposit(form.requestType) && (
                  <Input
                    label="بودجه رهن"
                    value={form.budgetDeposit}
                    onChange={(v) => setForm({ ...form, budgetDeposit: v.replace(/\D/g, '') })}
                  />
                )}
                {showsRent(form.requestType) && (
                  <Input
                    label="بودجه اجاره"
                    value={form.budgetRent}
                    onChange={(v) => setForm({ ...form, budgetRent: v.replace(/\D/g, '') })}
                  />
                )}
                {showsBuy(form.requestType) && (
                  <Input
                    label="بودجه خرید"
                    value={form.budgetBuy}
                    onChange={(v) => setForm({ ...form, budgetBuy: v.replace(/\D/g, '') })}
                  />
                )}
                <Select
                  label="کیفیت لید"
                  value={form.quality}
                  options={LEAD_QUALITIES}
                  onChange={(v) => setForm({ ...form, quality: v })}
                />
                <Select
                  label="تأمین‌کننده فایل"
                  value={form.supplier}
                  options={FILE_SUPPLIERS}
                  onChange={(v) => setForm({ ...form, supplier: v })}
                />
                <Select
                  label="نوع ورود"
                  value={form.entryType}
                  options={ENTRY_TYPES}
                  onChange={(v) => setForm({ ...form, entryType: v })}
                />
                <Input
                  label="کد فایل مرتبط"
                  value={form.propertyCode}
                  dir="ltr"
                  onChange={(v) => setForm({ ...form, propertyCode: v.toUpperCase() })}
                />
                <div className="sm:col-span-2 lg:col-span-3">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busy}
                    onClick={() =>
                      send(`leads/${lead.id}`, 'PATCH', {
                        fullName: form.fullName.trim(),
                        mobile: form.mobile.trim(),
                        phone: form.phone.trim() || null,
                        contactType: form.contactType,
                        requestType: form.requestType,
                        assetType: form.assetType,
                        regionNumber: form.regionNumber || null,
                        neighborhoodText: form.neighborhoodText || null,
                        area: num(form.area),
                        bedrooms: num(form.bedrooms),
                        budgetDeposit: num(form.budgetDeposit),
                        budgetRent: num(form.budgetRent),
                        budgetBuy: num(form.budgetBuy),
                        quality: form.quality,
                        supplier: form.supplier,
                        entryType: form.entryType,
                        propertyCode: form.propertyCode || null,
                      }).then((ok) => ok && setEdit(false))
                    }
                  >
                    ذخیره تغییرات
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-semibold">گردش وضعیت</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`rounded-lg px-2 py-1 text-xs ${leadStatusTone(lead.status)}`}>
                {leadStatusLabel(lead.status)}
              </span>
              {lead.allowedStatuses.map((status) => (
                <button
                  key={status}
                  type="button"
                  className="btn btn-ghost !py-1 !text-xs"
                  disabled={busy}
                  onClick={() => send(`leads/${lead.id}/status`, 'POST', { status })}
                >
                  → {leadStatusLabel(status)}
                </button>
              ))}
              {lead.allowedStatuses.length === 0 && (
                <span className="text-xs text-slate-400">وضعیت نهایی است.</span>
              )}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-semibold">ثبت پیگیری جدید</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <select className="input" value={activityType} onChange={(e) => setActivityType(e.target.value)}>
                {ACTIVITY_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <div className="sm:col-span-2">
                <JalaliDatePicker
                  value={followUp}
                  onChange={setFollowUp}
                  placeholder="تاریخ پیگیری بعدی"
                />
              </div>
            </div>
            <textarea
              className="input mt-2 min-h-20"
              placeholder="نتیجه تماس، بازدید یا یادداشت…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary mt-2"
              disabled={busy || note.trim().length < 2}
              onClick={async () => {
                const ok = await send(`leads/${lead.id}/activities`, 'POST', {
                  type: activityType,
                  note,
                  nextFollowUpAt: followUp ? `${followUp}T09:00:00` : null,
                });
                if (ok) setNote('');
              }}
            >
              ثبت پیگیری
            </button>
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-semibold">تاریخچه فعالیت‌ها ({lead.activities.length})</h2>
            <ol className="mt-3 space-y-3 text-xs">
              {lead.activities.map((activity) => (
                <li key={activity.id} className="border-r-2 border-slate-200 pr-3">
                  <p className="font-medium">
                    {activity.typeLabel} · {activity.note}
                  </p>
                  <p className="mt-0.5 text-slate-400">
                    {activity.byName ?? 'سیستم'} · {new Date(activity.createdAt).toLocaleString('fa-IR')}
                  </p>
                </li>
              ))}
              {lead.activities.length === 0 && <li className="text-slate-400">پیگیری ثبت نشده است.</li>}
            </ol>
          </section>
        </div>

        {/* ستون کنار */}
        <div className="space-y-4">
          <section className="card p-5">
            <h2 className="text-sm font-semibold">وضعیت و اقدام بعدی</h2>
            <div className="mt-2 flex flex-wrap gap-1 text-[11px]">
              <span className={`rounded-lg px-2 py-1 ${leadStatusTone(lead.status)}`}>
                {leadStatusLabel(lead.status)}
              </span>
              <span className="rounded-lg bg-slate-100 px-2 py-1 text-slate-600">
                کیفیت {lead.quality ? (lead.quality === 'a_plus' ? 'A+' : lead.quality.toUpperCase()) : '—'}
              </span>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <label className="block">
                <span className="mb-1 block text-slate-500">اقدام بعدی</span>
                <select className="input" value={nextAction} onChange={(e) => setNextAction(e.target.value)}>
                  <option value="">—</option>
                  {NEXT_ACTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-slate-500">تاریخ پیگیری بعدی</span>
                <JalaliDatePicker value={followUp} onChange={setFollowUp} />
              </label>
              <label className="block">
                <span className="mb-1 block text-slate-500">تاریخ بازدید</span>
                <JalaliDatePicker value={visitDate} onChange={setVisitDate} />
              </label>
              <button
                type="button"
                className="btn btn-ghost w-full !py-1 !text-xs"
                disabled={busy}
                onClick={() =>
                  send(`leads/${lead.id}`, 'PATCH', {
                    visitScheduledAt: visitDate ? `${visitDate}T09:00:00` : null,
                  })
                }
              >
                ذخیره تاریخ بازدید
              </button>
              <label className="block">
                <span className="mb-1 block text-slate-500">نتیجه آخرین پیگیری</span>
                <textarea
                  className="input min-h-16"
                  value={lastResult}
                  onChange={(e) => setLastResult(e.target.value)}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-slate-500">دلیل عدم قرارداد</span>
                <select className="input" value={lossReason} onChange={(e) => setLossReason(e.target.value)}>
                  <option value="">—</option>
                  {LOSS_REASONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              {lossReason === 'other' && (
                <label className="block">
                  <span className="mb-1 block text-slate-500">توضیح دلیل</span>
                  <input className="input" value={lossNote} onChange={(e) => setLossNote(e.target.value)} />
                </label>
              )}
              <label className="block">
                <span className="mb-1 block text-slate-500">توضیحات پرونده</span>
                <textarea className="input min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
              <button
                type="button"
                className="btn btn-primary w-full"
                disabled={busy}
                onClick={() =>
                  send(`leads/${lead.id}`, 'PATCH', {
                    nextAction: nextAction || null,
                    nextFollowUpAt: followUp ? `${followUp}T09:00:00` : null,
                    lastResult: lastResult.trim() || null,
                    lossReason: lossReason || null,
                    lossNote: lossReason === 'other' ? lossNote.trim() || null : null,
                    notes: notes.trim() || null,
                  })
                }
              >
                ذخیره پیگیری
              </button>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-semibold">مالکیت و ارتباطات</h2>
            <dl className="mt-2 space-y-1 text-xs text-slate-600">
              <Row label="مشاور مسئول" value={lead.agent ? `${lead.agent.fullName} (${lead.agent.employeeCode})` : 'بدون مشاور'} />
              <Row label="کد لید" value={lead.code} mono />
              <Row
                label="تاریخ ایجاد"
                value={formatJalali(lead.createdAt)}
              />
              <Row label="حساب مشتری" value={lead.customer?.fullName} />
            </dl>
            <div className="mt-2 flex gap-3 text-xs">
              <a href={`tel:${lead.mobile}`} className="text-[var(--brand)] hover:underline">
                تماس با مشتری
              </a>
              {lead.phone && (
                <a href={`tel:${lead.phone}`} className="text-slate-500 hover:underline">
                  تلفن دوم
                </a>
              )}
            </div>

            {lead.property && (
              <div className="mt-3 rounded-xl bg-slate-50 p-2 text-xs">
                <p className="text-slate-500">فایل مرتبط</p>
                <p className="mt-1 font-medium">{lead.property.title}</p>
                <p dir="ltr" className="text-right font-mono text-[11px] text-slate-500">
                  {lead.property.code}
                </p>
              </div>
            )}

            {canAssign && agents && (
              <div className="mt-3">
                <span className="mb-1 block text-xs text-slate-500">تغییر مشاور مسئول</span>
                <select className="input" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
                  <option value="">بدون مشاور</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.fullName} ({agent.employeeCode})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-ghost mt-2 w-full"
                  disabled={busy}
                  onClick={() => send(`leads/${lead.id}/assign`, 'POST', { agentId: agentId || null })}
                >
                  ذخیره مشاور
                </button>
              </div>
            )}
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">تصاویر ({lead.media.length})</h2>
              <button
                type="button"
                className="btn btn-ghost !py-1 !text-xs"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? 'در حال بارگذاری…' : 'افزودن تصویر'}
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(event) => {
                void onUpload(event.target.files);
                event.target.value = '';
              }}
            />
            <div className="mt-3 grid grid-cols-3 gap-2">
              {lead.media.map((item) => (
                <div key={item.id} className="group relative overflow-hidden rounded-lg border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.url} alt="" className="h-20 w-full object-cover" />
                  <button
                    type="button"
                    className="absolute left-1 top-1 rounded bg-black/60 px-1 text-[10px] text-white opacity-0 transition group-hover:opacity-100"
                    disabled={busy}
                    onClick={() => send(`leads/${lead.id}/media/${item.id}`, 'DELETE')}
                    aria-label="حذف"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {lead.media.length === 0 && (
                <p className="col-span-3 py-2 text-center text-[11px] text-slate-400">تصویری ثبت نشده است.</p>
              )}
            </div>
          </section>

          {basePath && (
            <a href={basePath} className="block text-center text-xs text-slate-500 hover:underline">
              بازگشت به فهرست لیدها
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string | null | undefined; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-400">{label}</dt>
      <dd className={`${mono ? 'font-mono text-[11px]' : ''} ${value ? '' : 'text-slate-300'}`} dir={mono ? 'ltr' : undefined}>
        {value || '—'}
      </dd>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  dir,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  dir?: 'ltr' | 'rtl';
}) {
  return (
    <label className="block text-xs font-medium text-slate-600">
      <span className="mb-1 block">{label}</span>
      <input className="input" dir={dir} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-xs font-medium text-slate-600">
      <span className="mb-1 block">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
