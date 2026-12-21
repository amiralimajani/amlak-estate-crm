import Link from 'next/link';
import { apiGet, can, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { LeadWorkspace } from '@/components/LeadWorkspace';
import type { LeadDetail } from '@/lib/lead';

export const dynamic = 'force-dynamic';

export default async function AdminLeadPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  const { id } = await params;
  const canAssign = can(profile, 'leads.assign');

  const [lead, agents] = await Promise.all([
    apiGet<LeadDetail>(`/leads/${id}`),
    canAssign
      ? apiGet<{ id: string; fullName: string; employeeCode: string; isActive: boolean }[]>('/agents')
      : Promise.resolve([]),
  ]);

  return (
    <Shell profile={profile} nav={adminNav('/admin/leads')} active="/admin/leads">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/admin/leads" className="hover:underline">
              لیدها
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
        <div className="text-xs text-slate-500">
          {lead.office ? `دفتر: ${lead.office.name}` : 'بدون دفتر'}
        </div>
      </div>

      <LeadWorkspace
        lead={lead}
        agents={agents.filter((agent) => agent.isActive)}
        canAssign={canAssign}
        basePath="/admin/leads"
      />
    </Shell>
  );
}
