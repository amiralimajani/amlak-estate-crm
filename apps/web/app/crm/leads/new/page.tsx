import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/api';
import { crmNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { LeadForm } from '@/components/LeadForm';

export const dynamic = 'force-dynamic';

export default async function CrmNewLeadPage() {
  const profile = await requireProfile();
  if (!['AGENT', 'OFFICE_MANAGER', 'SUPER_ADMIN'].includes(profile.role)) redirect('/panel');

  return (
    <Shell profile={profile} nav={crmNav()} active="/crm/leads">
      <div className="mb-6">
        <h1 className="text-xl font-bold">ثبت لید مشاور</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          اطلاعات مشتری، نیاز ملکی، بودجه، منبع و پیگیری را ثبت کنید؛ لید به‌صورت خودکار به پرونده شما
          تخصیص می‌یابد.
        </p>
      </div>
      <LeadForm
        basePath="/crm/leads"
        registrarName={profile.fullName}
        agentMode
        defaultOfficeId={profile.office?.id ?? ''}
      />
    </Shell>
  );
}
