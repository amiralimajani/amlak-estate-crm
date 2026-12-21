import { apiGet, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { PropertyForm } from '@/components/PropertyForm';
import type { AmenityOption, RegionOption } from '@/lib/property';

export const dynamic = 'force-dynamic';

export default async function NewPropertyPage() {
  const profile = await requireProfile();
  const [regions, amenities] = await Promise.all([
    apiGet<RegionOption[]>('/regions'),
    apiGet<AmenityOption[]>('/amenities'),
  ]);

  return (
    <Shell profile={profile} nav={adminNav('/admin/properties')} active="/admin/properties">
      <div className="mb-6">
        <h1 className="text-xl font-bold">ثبت فایل جدید</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          کد فایل به‌صورت خودکار تولید می‌شود؛ پس از ذخیره می‌توانید رسانه اضافه کنید.
        </p>
      </div>
      <PropertyForm regions={regions} amenities={amenities} />
    </Shell>
  );
}
