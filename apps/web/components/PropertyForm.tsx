'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PropertyFields } from './PropertyFields';
import {
  draftToPayload,
  emptyDraft,
  type AmenityOption,
  type PropertyDraft,
  type RegionOption,
} from '@/lib/property';

export function PropertyForm({
  regions,
  amenities,
  basePath = '/admin/properties',
}: {
  regions: RegionOption[];
  amenities: AmenityOption[];
  basePath?: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<PropertyDraft>({
    ...emptyDraft,
    regionId: regions[0]?.id ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (patch: Partial<PropertyDraft>) => setDraft((prev) => ({ ...prev, ...patch }));

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch('/api/proxy/properties', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(draftToPayload(draft)),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);

    if (!res.ok) {
      setError(data?.message ?? 'ثبت فایل ناموفق بود.');
      return;
    }
    router.push(`${basePath}/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <PropertyFields value={draft} onChange={update} regions={regions} amenities={amenities} />

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="flex items-center gap-3">
        <button className="btn btn-primary" disabled={saving || !draft.regionId}>
          {saving ? 'در حال ثبت…' : 'ثبت فایل به‌صورت پیش‌نویس'}
        </button>
        <p className="text-xs text-slate-500">
          فایل ابتدا «پیش‌نویس» ذخیره می‌شود؛ سپس از صفحه فایل برای تأیید ارسال کنید.
        </p>
      </div>
    </form>
  );
}
