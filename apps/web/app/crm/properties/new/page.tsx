import { redirect } from 'next/navigation';
import { apiGet, requireProfile } from '@/lib/api';
import { crmNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { PropertyForm } from '@/components/PropertyForm';
import type { AmenityOption, RegionOption } from '@/lib/property';

export const dynamic = 'force-dynamic';

export default async function CrmNewPropertyPage() {
  const profile = await requireProfile();
  if (!['AGENT', 'OFFICE_MANAGER', 'SUPER_ADMIN'].includes(profile.role)) redirect('/panel');

  const [regions, amenities] = await Promise.all([
    apiGet<RegionOption[]>('/regions'),
    apiGet<AmenityOption[]>('/amenities'),
  ]);

  return (
    <Shell profile={profile} nav={crmNav()} active="/crm/properties">
      <div className="mb-6">
        <h1 className="text-xl font-bold">ثبت فایل جدید</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          فایل پس از ثبت به‌صورت پیش‌نویس ذخیره می‌شود؛ سپس برای تأیید مدیر ارسال کنید.
        </p>
      </div>
      <PropertyForm regions={regions} amenities={amenities} basePath="/crm/properties" />
    </Shell>
  );
}
