import { apiGet, can, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import { AgentManager, type AgentRow, type OfficeOption } from '@/components/AgentManager';

export const dynamic = 'force-dynamic';

export default async function AgentsPage() {
  const profile = await requireProfile();
  const [agents, offices] = await Promise.all([
    apiGet<AgentRow[]>('/agents?includeInactive=true'),
    apiGet<OfficeOption[]>('/offices'),
  ]);

  return (
    <Shell profile={profile} nav={adminNav('/admin/agents')} active="/admin/agents">
      <div className="mb-6">
        <h1 className="text-xl font-bold">مدیریت مشاوران</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          ثبت مشاور به‌صورت خودکار حساب کاربری و فضای CRM او را ایجاد می‌کند.
        </p>
      </div>

      <AgentManager
        agents={agents}
        offices={offices}
        canManage={can(profile, 'agents.manage')}
        canTransfer={can(profile, 'agents.transfer')}
        defaultOfficeId={profile.office?.id}
      />
    </Shell>
  );
}
