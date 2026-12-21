'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { PropertyFields } from './PropertyFields';
import {
  draftToPayload,
  money,
  STATUS_LABEL,
  STATUS_TONE,
  type AmenityOption,
  type PropertyDetail,
  type PropertyDraft,
  type RegionOption,
} from '@/lib/property';

export function PropertyEditor({
  property,
  regions,
  amenities,
  agents = [],
  basePath = '/admin/properties',
}: {
  property: PropertyDetail;
  regions: RegionOption[];
  amenities: AmenityOption[];
  agents?: { id: string; fullName: string; office: { id: string; name: string } | null }[];
  basePath?: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<PropertyDraft>({
    title: property.title,
    dealType: property.dealType,
    propertyType: property.propertyType,
    regionId: property.region?.id ?? '',
    neighborhoodId: property.neighborhood?.id ?? '',
    address: property.address ?? '',
    area: property.area?.toString() ?? '',
    bedrooms: property.bedrooms?.toString() ?? '',
    bathrooms: property.bathrooms?.toString() ?? '',
    floor: property.floor?.toString() ?? '',
    totalFloors: property.totalFloors?.toString() ?? '',
    buildYear: property.buildYear?.toString() ?? '',
    priceTotal: property.priceTotal?.toString() ?? '',
    deposit: property.deposit?.toString() ?? '',
    rent: property.rent?.toString() ?? '',
    description: property.description ?? '',
    ownerName: property.owner?.name ?? '',
    ownerPhone: property.owner?.masked ? '' : (property.owner?.phone ?? ''),
    hasParking: property.hasParking,
    hasElevator: property.hasElevator,
    hasStorage: property.hasStorage,
    hasBalcony: property.hasBalcony,
    amenityIds: property.amenities.map((item) => item.id),
  });
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tourEnabled, setTourEnabled] = useState(property.virtualTourEnabled);
  const [tourUrl, setTourUrl] = useState(property.virtualTourUrl ?? '');
  const [selectedAgentId, setSelectedAgentId] = useState(property.assignedAgentId ?? '');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (patch: Partial<PropertyDraft>) => setDraft((prev) => ({ ...prev, ...patch }));

  async function request(path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) {
    const res = await fetch(`/api/proxy/${path}`, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message ?? 'عملیات ناموفق بود.');
    return data;
  }

  async function onSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await request(`properties/${property.id}`, 'PATCH', draftToPayload(draft));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره ناموفق بود.');
    } finally {
      setSaving(false);
    }
  }

  async function onStatus(path: string, body?: unknown) {
    setBusy(true);
    setError(null);
    try {
      await request(`properties/${property.id}/${path}`, 'POST', body);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تغییر وضعیت ناموفق بود.');
    } finally {
      setBusy(false);
    }
  }

  async function onAssignAgent() {
    if (!selectedAgentId) return;
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('agent_id', selectedAgentId);
      const res = await fetch(`/api/proxy/properties/${property.id}/assign-agent`, { method: 'POST', body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'واگذاری ناموفق بود.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'واگذاری ناموفق بود.');
    } finally {
      setBusy(false);
    }
  }

  async function onVirtualTourToggle() {
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('enabled', String(tourEnabled));
      if (tourEnabled) form.append('url', tourUrl);
      const res = await fetch(`/api/proxy/properties/${property.id}/virtual-tour`, { method: 'POST', body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'عملیات ناموفق بود.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'عملیات ناموفق بود.');
    } finally {
      setBusy(false);
    }
  }

  async function onUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch(`/api/upload?propertyId=${property.id}`, { method: 'POST', body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message ?? 'بارگذاری ناموفق بود.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'بارگذاری ناموفق بود.');
    } finally {
      setUploading(false);
    }
  }

  const statusActions = [
    { need: property.status === 'draft' && property.canEdit, label: 'ارسال برای تأیید', path: 'submit' },
    { need: property.canApprove, label: 'تأیید فایل', path: 'approve' },
    { need: property.canApprove, label: 'برگشت برای اصلاح', path: 'reject' },
    { need: property.canPublish, label: 'انتشار در سایت', path: 'publish' },
    { need: property.canUnpublish, label: 'لغو انتشار', path: 'unpublish' },
    {
      need: ['published', 'reserved'].includes(property.status) && property.canEdit,
      label: 'رزرو شد',
      path: 'status',
      body: { status: 'reserved' },
    },
    {
      need: ['published', 'reserved'].includes(property.status) && property.canEdit,
      label: 'فروخته شد',
      path: 'status',
      body: { status: 'sold' },
    },
    {
      need: property.status !== 'inactive' && property.canEdit,
      label: 'غیرفعال',
      path: 'status',
      body: { status: 'inactive' },
    },
  ].filter((item) => item.need);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Link href={basePath} className="text-xs text-slate-500 hover:underline">
              فایل‌ها
            </Link>
            <span className="text-xs text-slate-400">/</span>
            <span dir="ltr" className="font-mono text-xs text-slate-500">
              {property.code}
            </span>
          </div>
          <h1 className="mt-1 text-xl font-bold">{property.title}</h1>
        </div>
        <span className={`rounded-lg px-3 py-1 text-xs ${STATUS_TONE[property.status] ?? 'bg-slate-100'}`}>
          {STATUS_LABEL[property.status] ?? property.status}
        </span>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {statusActions.map((action) => (
          <button
            key={action.label}
            type="button"
            className="btn btn-ghost"
            disabled={busy}
            onClick={() => onStatus(action.path, action.body)}
          >
            {action.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <form onSubmit={onSave} className="space-y-4">
            <PropertyFields
              value={draft}
              onChange={update}
              regions={regions}
              amenities={amenities}
              disabled={!property.canEdit}
            />
            {property.canEdit && (
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
              </button>
            )}
          </form>
        </div>

        <div className="space-y-4">
          <section className="card p-5">
            <h2 className="text-sm font-semibold">رسانه ({property.media.length})</h2>
            {property.canEdit && (
              <label className="mt-3 block cursor-pointer rounded-xl border border-dashed border-slate-300 p-3 text-center text-xs text-slate-500 hover:border-slate-400">
                {uploading ? 'در حال بارگذاری…' : 'افزودن تصویر یا ویدئو (JPG/PNG/WebP/MP4)'}
                <input
                  type="file"
                  className="hidden"
                  accept="image/jpeg,image/png,image/webp,video/mp4"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void onUpload(file);
                    event.target.value = '';
                  }}
                />
              </label>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2">
              {property.media.map((item) => (
                <div key={item.id} className="overflow-hidden rounded-lg border border-slate-200">
                  {item.type === 'image' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.url} alt={item.caption ?? property.title} className="h-24 w-full object-cover" />
                  ) : (
                    <div className="grid h-24 place-items-center bg-slate-100 text-xs text-slate-500">ویدئو</div>
                  )}
                  <div className="flex items-center justify-between px-2 py-1 text-[11px]">
                    <button
                      type="button"
                      className={item.isCover ? 'font-semibold text-emerald-700' : 'text-slate-500 hover:underline'}
                      disabled={!property.canEdit || item.isCover || busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await request(`properties/${property.id}/media/${item.id}`, 'PATCH', { isCover: true });
                          router.refresh();
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'عملیات ناموفق بود.');
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {item.isCover ? 'کاور' : 'انتخاب کاور'}
                    </button>
                    {property.canEdit && (
                      <button
                        type="button"
                        className="text-rose-600 hover:underline"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            await request(`properties/${property.id}/media/${item.id}`, 'DELETE');
                            router.refresh();
                          } catch (err) {
                            setError(err instanceof Error ? err.message : 'حذف ناموفق بود.');
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        حذف
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {property.media.length === 0 && (
                <p className="col-span-2 py-3 text-center text-xs text-slate-400">رسانه‌ای ثبت نشده است.</p>
              )}
            </div>
          </section>

          {property.canToggleVirtualTour && (
            <section className="card p-5 space-y-3">
              <h2 className="text-sm font-semibold">تور مجازی</h2>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={tourEnabled}
                  onChange={(e) => setTourEnabled(e.target.checked)}
                  disabled={busy}
                />
                فعال‌سازی تور مجازی
              </label>
              {tourEnabled && (
                <input
                  type="url"
                  className="input w-full text-sm"
                  placeholder="https://... آدرس تور مجازی"
                  value={tourUrl}
                  onChange={(e) => setTourUrl(e.target.value)}
                  disabled={busy}
                />
              )}
              <button
                type="button"
                className="btn btn-ghost w-full"
                disabled={busy}
                onClick={() => void onVirtualTourToggle()}
              >
                {busy ? 'در حال ذخیره…' : 'ذخیره تور مجازی'}
              </button>
              {property.virtualTourEnabled && property.virtualTourUrl && (
                <a
                  href={property.virtualTourUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-xs text-[var(--gold)] hover:underline"
                >
                  مشاهده تور فعلی →
                </a>
              )}
            </section>
          )}

          {agents.length > 0 && (
            <section className="card p-5 space-y-3">
              <h2 className="text-sm font-semibold">واگذاری به مشاور</h2>
              <p className="text-xs text-slate-500">
                با انتخاب مشاور، این فایل به دفتر و مشاور مربوطه واگذار می‌شود و یک لید در CRM ایجاد می‌گردد.
              </p>
              <select
                className="input w-full text-sm"
                value={selectedAgentId}
                onChange={(e) => setSelectedAgentId(e.target.value)}
                disabled={busy}
              >
                <option value="">انتخاب مشاور</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.fullName} — {a.office?.name ?? 'بدون دفتر'}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary w-full"
                disabled={busy || !selectedAgentId}
                onClick={() => void onAssignAgent()}
              >
                {busy ? 'در حال واگذاری…' : 'واگذاری به مشاور'}
              </button>
              {property.assignedAgentId && (
                <p className="text-xs text-emerald-700">این فایل به یک مشاور واگذار شده است.</p>
              )}
            </section>
          )}

          <section className="card p-5">
            <h2 className="text-sm font-semibold">مالک</h2>
            {property.owner ? (
              <div className="mt-2 text-sm">
                <p>{property.owner.name}</p>
                <p dir="ltr" className="mt-1 text-right font-mono text-xs text-slate-500">
                  {property.owner.phone}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-400">مالکی ثبت نشده است.</p>
            )}
            {property.office && (
              <p className="mt-3 text-xs text-slate-500">
                دفتر: {property.office.name}
                {property.createdByName ? ` · ثبت: ${property.createdByName}` : ''}
              </p>
            )}
            {property.pricePerMeter ? (
              <p className="mt-1 text-xs text-slate-500">قیمت هر متر: {money(property.pricePerMeter)} تومان</p>
            ) : null}
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-semibold">تاریخچه وضعیت</h2>
            <ol className="mt-3 space-y-3 text-xs">
              {property.history.map((row) => (
                <li key={row.id} className="border-r-2 border-slate-200 pr-3">
                  <p className="font-medium">
                    {row.from ? `${STATUS_LABEL[row.from] ?? row.from} → ` : ''}
                    {STATUS_LABEL[row.to] ?? row.to}
                  </p>
                  <p className="mt-0.5 text-slate-400">
                    {row.byName ?? 'سیستم'}
                    {row.reason ? ` · ${row.reason}` : ''}
                  </p>
                </li>
              ))}
              {property.history.length === 0 && <li className="text-slate-400">تاریخچه‌ای ثبت نشده است.</li>}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
