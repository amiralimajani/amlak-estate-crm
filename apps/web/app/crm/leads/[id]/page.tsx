import Link from 'next/link';
import { redirect } from 'next/navigation';
import { apiGet, requireProfile } from '@/lib/api';
import { crmNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { LeadWorkspace } from '@/components/LeadWorkspace';
import type { LeadDetail } from '@/lib/lead';

export const dynamic = 'force-dynamic';

export default async function CrmLeadPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  if (!['AGENT', 'OFFICE_MANAGER', 'SUPER_ADMIN'].includes(profile.role)) redirect('/panel');

  const { id } = await params;
  const lead = await apiGet<LeadDetail>(`/leads/${id}`);

  return (
    <Shell profile={profile} nav={crmNav()} active="/crm/leads">
      <div className="mb-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/crm/leads" className="hover:underline">
            لیدهای من
          </Link>
          <span className="text-slate-400">/</span>
          <span dir="ltr" className="font-mono">
            {lead.code}
          </span>
        </div>
        <h1 className="mt-1 text-xl font-bold">{lead.fullName}</h1>
        <p dir="ltr" className="mt-1 text-right font-mono text-xs text-slate-500">
          {lead.mobile}
        </p>
      </div>

      <LeadWorkspace lead={lead} canAssign={false} basePath="/crm/leads" />
    </Shell>
  );
}
