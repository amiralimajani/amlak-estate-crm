import { apiGet, can, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { ApplicationQueue } from '@/components/ApplicationQueue';

export const dynamic = 'force-dynamic';

interface ApplicationRow {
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

export default async function ApplicationsPage() {
  const profile = await requireProfile();
  const [data, offices] = await Promise.all([
    apiGet<{ items: ApplicationRow[]; counts: Record<string, number> }>('/agent-applications'),
    apiGet<{ id: string; name: string }[]>('/offices'),
  ]);

  return (
    <Shell profile={profile} nav={adminNav('/admin/applications')} active="/admin/applications">
      <div className="mb-6">
        <h1 className="text-xl font-bold">درخواست‌های مشاور شدن</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          اطلاعات متقاضیان از فرم عمومی `/apply` دریافت می‌شود؛ با تأیید، حساب مشاور با شماره و رمزی
          که تعیین می‌کنید ساخته می‌شود.
        </p>
      </div>

      <ApplicationQueue
        applications={data.items}
        counts={data.counts}
        offices={offices}
        canManage={can(profile, 'agents.manage')}
        defaultOfficeId={profile.office?.id}
      />
    </Shell>
  );
}
