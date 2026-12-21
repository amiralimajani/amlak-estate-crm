'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import { JalaliDatePicker } from './JalaliDatePicker';
import {
  ASSET_TYPES,
  CONTACT_TYPES,
  emptyLeadDraft,
  ENTRY_TYPES,
  FILE_SUPPLIERS,
  LEAD_QUALITIES,
  LEAD_SOURCES,
  leadDraftToPayload,
  LOSS_REASONS,
  NEXT_ACTIONS,
  REQUEST_TYPES,
  SELECTABLE_STATUSES,
  showsBuy,
  showsDeposit,
  showsRent,
  SOCIAL_NETWORKS,
  type LeadDraft,
} from '@/lib/lead';
import { formatJalali, todayIso } from '@/lib/jalali';

interface AgentOption {
  id: string;
  fullName: string;
  employeeCode: string;
}

interface OfficeOption {
  id: string;
  name: string;
}

interface PropertyOption {
  id: string;
  code: string;
  title: string;
  status: string;
}

interface UploadItem {
  id: string;
  file: File;
  preview: string;
}

export function LeadForm({
  basePath,
  registrarName,
  offices = [],
  agents = [],
  agentMode = false,
  defaultOfficeId = '',
}: {
  basePath: string;
  registrarName: string;
  offices?: OfficeOption[];
  agents?: AgentOption[];
  agentMode?: boolean;
  defaultOfficeId?: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<LeadDraft>({
    ...emptyLeadDraft,
    officeId: defaultOfficeId,
    nextFollowUpAt: todayIso(),
  });
  const [images, setImages] = useState<UploadItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ id: string; code: string } | null>(null);
  const [propertyQuery, setPropertyQuery] = useState('');
  const [propertyResults, setPropertyResults] = useState<PropertyOption[]>([]);
  const [searchingProperty, setSearchingProperty] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = (patch: Partial<LeadDraft>) => setDraft((prev) => ({ ...prev, ...patch }));
  const today = useMemo(() => formatJalali(todayIso()), []);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    const next: UploadItem[] = [];
    Array.from(list).forEach((file) => {
      if (!allowed.includes(file.type)) {
        setError('فقط تصاویر JPG، PNG و WEBP مجاز هستند.');
        return;
      }
      next.push({ id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`, file, preview: URL.createObjectURL(file) });
    });
    if (next.length) {
      setImages((prev) => [...prev, ...next]);
      setError(null);
    }
  }

  function removeFile(id: string) {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((item) => item.id !== id);
    });
  }

  async function searchProperty() {
    if (!propertyQuery.trim()) return;
    setSearchingProperty(true);
    try {
      const res = await fetch(`/api/proxy/properties?q=${encodeURIComponent(propertyQuery.trim())}&pageSize=5`);
      const data = await res.json().catch(() => ({ items: [] }));
      setPropertyResults(data.items ?? []);
    } finally {
      setSearchingProperty(false);
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^09\d{9}$/.test(draft.mobile.trim())) {
      setError('شماره تماس باید ۱۱ رقم و با ۰۹ شروع شود.');
      return;
    }
    setSaving(true);
    setError(null);

    const res = await fetch('/api/proxy/leads', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(leadDraftToPayload(draft)),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setSaving(false);
      setError(data?.message ?? 'ثبت لید ناموفق بود.');
      return;
    }

    // آپلود تصاویر به پرونده همان لید
    for (const item of images) {
      const form = new FormData();
      form.append('file', item.file);
      await fetch(`/api/upload?leadId=${data.id}`, { method: 'POST', body: form }).catch(() => null);
    }

    setSaving(false);
    setDone({ id: data.id, code: data.code });
    setImages([]);
    router.refresh();
  }

  if (done) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
          ✓
        </div>
        <h2 className="mt-4 text-lg font-bold">لید با موفقیت ثبت شد</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          کد لید:{' '}
          <span dir="ltr" className="font-mono font-semibold text-slate-800">
            {done.code}
          </span>
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Link href={`${basePath}/${done.id}`} className="btn btn-primary">
            مشاهده پرونده لید
          </Link>
          <button type="button" className="btn btn-ghost" onClick={() => setDone(null)}>
            ثبت لید جدید
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* ۱. اطلاعات اولیه */}
      <section className="card p-5">
        <SectionTitle index="۱" title="اطلاعات اولیه لید" hint="کد لید، تاریخ ثبت و ثبت‌کننده خودکار ثبت می‌شوند." />
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="کد لید (خودکار)">
            <input className="input bg-slate-50 text-center font-mono text-xs" value="پس از ثبت" disabled />
          </Field>
          <Field label="تاریخ ثبت">
            <input className="input bg-slate-50 text-center text-xs" value={today} disabled />
          </Field>
          <Field label="ثبت‌کننده">
            <input className="input bg-slate-50 text-xs" value={registrarName} disabled />
          </Field>
          <Field label="مشاور مسئول">
            {agentMode ? (
              <input className="input bg-slate-50 text-xs" value={`${registrarName} (شما)`} disabled />
            ) : (
              <select className="input" value={draft.agentId} onChange={(e) => update({ agentId: e.target.value })}>
                <option value="">انتخاب مشاور…</option>
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.fullName} ({agent.employeeCode})
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="نام و نام خانوادگی مشتری *">
            <input
              className="input"
              required
              value={draft.fullName}
              onChange={(e) => update({ fullName: e.target.value })}
              placeholder="مثلاً علی رضایی"
            />
          </Field>
          <Field label="شماره تماس *">
            <input
              className="input text-left"
              dir="ltr"
              inputMode="numeric"
              required
              pattern="09[0-9]{9}"
              maxLength={11}
              value={draft.mobile}
              onChange={(e) => update({ mobile: e.target.value.replace(/\D/g, '') })}
              placeholder="09121234567"
            />
          </Field>
          <Field label="تلفن دوم">
            <input
              className="input text-left"
              dir="ltr"
              value={draft.phone}
              onChange={(e) => update({ phone: e.target.value })}
            />
          </Field>
        </div>
      </section>

      {/* ۲. مشخصات درخواست */}
      <section className="card p-5">
        <SectionTitle index="۲" title="مشخصات درخواست مشتری" hint="نوع مخاطب، نوع درخواست و خصوصیات ملک موردنظر." />
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="نوع مخاطب">
            <select className="input" value={draft.contactType} onChange={(e) => update({ contactType: e.target.value })}>
              {CONTACT_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="نوع درخواست">
            <select className="input" value={draft.requestType} onChange={(e) => update({ requestType: e.target.value })}>
              {REQUEST_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="نوع ملک">
            <select className="input" value={draft.assetType} onChange={(e) => update({ assetType: e.target.value })}>
              {ASSET_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="منطقه (عدد)">
            <input
              className="input"
              inputMode="numeric"
              value={draft.regionNumber}
              onChange={(e) => update({ regionNumber: e.target.value.replace(/\D/g, '').slice(0, 4) })}
              placeholder="مثلاً ۵"
            />
          </Field>
          <Field label="محله">
            <input
              className="input"
              value={draft.neighborhoodText}
              onChange={(e) => update({ neighborhoodText: e.target.value })}
              placeholder="مثلاً پونک"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="متراژ (م²)">
              <input
                className="input"
                inputMode="numeric"
                value={draft.area}
                onChange={(e) => update({ area: e.target.value.replace(/\D/g, '') })}
              />
            </Field>
            <Field label="تعداد خواب">
              <input
                className="input"
                inputMode="numeric"
                value={draft.bedrooms}
                onChange={(e) => update({ bedrooms: e.target.value.replace(/\D/g, '') })}
              />
            </Field>
          </div>
        </div>
      </section>

      {/* ۳. بودجه */}
      <section className="card p-5">
        <SectionTitle
          index="۳"
          title="اطلاعات بودجه مشتری"
          hint="فیلدها بر اساس نوع درخواست نمایش داده می‌شوند (مبالغ به تومان)."
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {showsDeposit(draft.requestType) && (
            <Field label="بودجه رهن (تومان)">
              <input
                className="input"
                inputMode="numeric"
                value={draft.budgetDeposit}
                onChange={(e) => update({ budgetDeposit: e.target.value.replace(/\D/g, '') })}
                placeholder="مثلاً ۵۰۰۰۰۰۰۰۰"
              />
            </Field>
          )}
          {showsRent(draft.requestType) && (
            <Field label="بودجه اجاره ماهانه (تومان)">
              <input
                className="input"
                inputMode="numeric"
                value={draft.budgetRent}
                onChange={(e) => update({ budgetRent: e.target.value.replace(/\D/g, '') })}
              />
            </Field>
          )}
          {showsBuy(draft.requestType) && (
            <Field label="بودجه خرید و فروش (تومان)">
              <input
                className="input"
                inputMode="numeric"
                value={draft.budgetBuy}
                onChange={(e) => update({ budgetBuy: e.target.value.replace(/\D/g, '') })}
                placeholder="مثلاً ۸۰۰۰۰۰۰۰۰۰"
              />
            </Field>
          )}
        </div>
      </section>

      {/* ۴. منبع جذب */}
      <section className="card p-5">
        <SectionTitle index="۴" title="اطلاعات منبع جذب لید" hint="منبع ورود مشتری و جزئیات آن." />
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="منبع لید">
            <select className="input" value={draft.source} onChange={(e) => update({ source: e.target.value })}>
              {LEAD_SOURCES.filter((item) => ['cooperation', 'referral', 'ads', 'social'].includes(item.value)).map(
                (item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ),
              )}
            </select>
          </Field>
          {draft.source === 'social' && (
            <Field label="شبکه اجتماعی">
              <select
                className="input"
                value={draft.socialNetwork}
                onChange={(e) => update({ socialNetwork: e.target.value })}
                required
              >
                <option value="">انتخاب کنید…</option>
                {SOCIAL_NETWORKS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {draft.source === 'social' && draft.socialNetwork === 'other' && (
            <Field label="نام منبع (سایر)">
              <input
                className="input"
                value={draft.sourceOther}
                onChange={(e) => update({ sourceOther: e.target.value })}
                placeholder="مثلاً تلگرام"
              />
            </Field>
          )}
        </div>
      </section>

      {/* ۵. تأمین فایل و مسئولیت پیگیری */}
      <section className="card p-5">
        <SectionTitle index="۵" title="تأمین فایل و مسئولیت پیگیری" hint="تأمین‌کننده فایل، دفتر پیگیر و اتصال به بانک فایل." />
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="تأمین‌کننده فایل">
            <select className="input" value={draft.supplier} onChange={(e) => update({ supplier: e.target.value })}>
              {FILE_SUPPLIERS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="دفتر پیگیری‌کننده">
            {offices.length > 0 ? (
              <select className="input" value={draft.officeId} onChange={(e) => update({ officeId: e.target.value })}>
                <option value="">انتخاب دفتر…</option>
                {offices.map((office) => (
                  <option key={office.id} value={office.id}>
                    {office.name}
                  </option>
                ))}
              </select>
            ) : (
              <input className="input bg-slate-50" value="دفتر شما" disabled />
            )}
          </Field>
          <Field label="نوع ورود لید">
            <select className="input" value={draft.entryType} onChange={(e) => update({ entryType: e.target.value })}>
              {ENTRY_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2 lg:col-span-3">
            <Field label="کد فایل مرتبط (اختیاری)">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  className="input flex-1"
                  dir="ltr"
                  value={draft.propertyCode}
                  onChange={(e) => update({ propertyCode: e.target.value.toUpperCase(), propertyId: '' })}
                  placeholder="مثلاً F-26-0012"
                />
                <input
                  className="input flex-1"
                  value={propertyQuery}
                  onChange={(e) => setPropertyQuery(e.target.value)}
                  placeholder="جست‌وجوی فایل با کد یا عنوان…"
                />
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={searchingProperty}
                  onClick={searchProperty}
                >
                  {searchingProperty ? '…' : 'جست‌وجو'}
                </button>
              </div>
            </Field>
            {propertyResults.length > 0 && (
              <div className="mt-2 space-y-1 rounded-xl border border-slate-200 p-2 text-xs">
                {propertyResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-right hover:bg-slate-50"
                    onClick={() => {
                      update({ propertyId: item.id, propertyCode: item.code });
                      setPropertyResults([]);
                      setPropertyQuery('');
                    }}
                  >
                    <span>{item.title}</span>
                    <span dir="ltr" className="font-mono text-[11px] text-slate-500">
                      {item.code}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ۶ و ۷. کیفیت و وضعیت */}
      <section className="card p-5">
        <SectionTitle index="۶" title="کیفیت و وضعیت لید" hint="ارزیابی آمادگی مشتری و وضعیت فعلی پرونده." />
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="کیفیت لید">
            <select className="input" value={draft.quality} onChange={(e) => update({ quality: e.target.value })}>
              {LEAD_QUALITIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="وضعیت لید">
            <select className="input" value={draft.status} onChange={(e) => update({ status: e.target.value })}>
              {SELECTABLE_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="اقدام بعدی">
            <select className="input" value={draft.nextAction} onChange={(e) => update({ nextAction: e.target.value })}>
              <option value="">انتخاب کنید…</option>
              {NEXT_ACTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      {/* ۸ و ۹. پیگیری */}
      <section className="card p-5">
        <SectionTitle index="۷" title="پیگیری و نتیجه تماس" hint="تاریخ پیگیری بعدی، نتیجه آخرین تماس و دلیل عدم قرارداد." />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="تاریخ پیگیری بعدی">
            <JalaliDatePicker
              value={draft.nextFollowUpAt}
              onChange={(iso) => update({ nextFollowUpAt: iso })}
              placeholder="انتخاب تاریخ شمسی"
            />
          </Field>
          <Field label="دلیل عدم قرارداد">
            <select className="input" value={draft.lossReason} onChange={(e) => update({ lossReason: e.target.value })}>
              <option value="">—</option>
              {LOSS_REASONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          {draft.lossReason === 'other' && (
            <Field label="توضیح دلیل عدم قرارداد">
              <input className="input" value={draft.lossNote} onChange={(e) => update({ lossNote: e.target.value })} />
            </Field>
          )}
          <div className="sm:col-span-2">
            <Field label="نتیجه آخرین پیگیری">
              <textarea
                className="input min-h-20"
                value={draft.lastResult}
                onChange={(e) => update({ lastResult: e.target.value })}
                placeholder="خلاصه تماس، بازدید یا مذاکره…"
              />
            </Field>
          </div>
        </div>
      </section>

      {/* ۱۰. توضیحات */}
      <section className="card p-5">
        <SectionTitle index="۸" title="توضیحات تکمیلی" hint="نکات مهم مشتری، شرایط و مذاکرات." />
        <textarea
          className="input mt-3 min-h-28"
          value={draft.notes}
          onChange={(e) => update({ notes: e.target.value })}
          placeholder="هر نکته‌ای که برای پیگیری لازم است…"
        />
      </section>

      {/* ۱۱. تصاویر */}
      <section className="card p-5">
        <SectionTitle
          index="۹"
          title="تصاویر ملک یا فایل پیشنهادی"
          hint="JPG، PNG و WEBP · چند تصویر · حداکثر ۱۵ مگابایت هر فایل"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {images.map((item) => (
            <div key={item.id} className="group relative h-24 w-24 overflow-hidden rounded-xl border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.preview} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeFile(item.id)}
                className="absolute left-1 top-1 rounded-md bg-black/60 px-1.5 text-xs text-white"
                aria-label="حذف تصویر"
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="grid h-24 w-24 place-items-center rounded-xl border border-dashed border-slate-300 text-center text-[11px] text-slate-500 hover:border-slate-400"
          >
            افزودن
            <br />
            تصویر
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </section>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="sticky bottom-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
        <button className="btn btn-primary flex-1 sm:flex-none" disabled={saving}>
          {saving ? 'در حال ثبت…' : 'ثبت لید'}
        </button>
        <span className="text-xs text-slate-500">کد لید و تاریخ ثبت به‌صورت خودکار ساخته می‌شوند.</span>
      </div>
    </form>
  );
}

function SectionTitle({ index, title, hint }: { index: string; title: string; hint?: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--brand)]/10 text-xs font-bold text-[var(--brand)]">
        {index}
      </span>
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {hint && <p className="mt-0.5 text-[11px] text-slate-400">{hint}</p>}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs font-medium text-slate-600">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}
