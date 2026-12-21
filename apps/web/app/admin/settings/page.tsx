import { apiGet, can, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { CatalogSettings } from '@/components/CatalogSettings';
import type { AmenityOption, RegionOption } from '@/lib/property';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const profile = await requireProfile();
  const [regions, amenities] = await Promise.all([
    apiGet<RegionOption[]>('/regions'),
    apiGet<AmenityOption[]>('/amenities'),
  ]);

  return (
    <Shell profile={profile} nav={adminNav('/admin/settings')} active="/admin/settings">
      <div className="mb-6">
        <h1 className="text-xl font-bold">تنظیمات</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          مدیریت مناطق، محله‌ها و امکاناتی که در فرم فایل‌ها استفاده می‌شوند.
        </p>
      </div>
      <CatalogSettings
        regions={regions}
        amenities={amenities}
        canManage={can(profile, 'settings.manage')}
      />
    </Shell>
  );
}
