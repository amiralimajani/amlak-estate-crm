import { apiGet, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { LeadForm } from '@/components/LeadForm';

export const dynamic = 'force-dynamic';

export default async function NewLeadPage() {
  const profile = await requireProfile();
  const [offices, agents] = await Promise.all([
    apiGet<{ id: string; name: string; isActive: boolean }[]>('/offices'),
    apiGet<{ id: string; fullName: string; employeeCode: string; isActive: boolean }[]>('/agents'),
  ]);

  return (
    <Shell profile={profile} nav={adminNav('/admin/leads')} active="/admin/leads">
      <div className="mb-6">
        <h1 className="text-xl font-bold">ثبت لید جدید</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          با ثبت شماره موبایل، امکان تشخیص لید تکراری در پرونده مشتری وجود دارد.
        </p>
      </div>
      <LeadForm
        basePath="/admin/leads"
        registrarName={profile.fullName}
        offices={offices.filter((office) => office.isActive)}
        agents={agents.filter((agent) => agent.isActive)}
        defaultOfficeId={profile.office?.id ?? ''}
      />
    </Shell>
  );
}
