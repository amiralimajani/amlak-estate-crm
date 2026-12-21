import { apiGet, can, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { OfficeManager, type OfficeRow } from '@/components/OfficeManager';

export const dynamic = 'force-dynamic';

export default async function OfficesPage() {
  const profile = await requireProfile();
  const offices = await apiGet<OfficeRow[]>('/offices');

  return (
    <Shell profile={profile} nav={adminNav('/admin/offices')} active="/admin/offices">
      <div className="mb-6">
        <h1 className="text-xl font-bold">دفاتر و شعب</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          مدیریت ساختار چندشعبه‌ای مجموعه و مشاهده تعداد مشاوران هر دفتر.
        </p>
      </div>

      <OfficeManager offices={offices} canManage={can(profile, 'offices.manage')} />
    </Shell>
  );
}
