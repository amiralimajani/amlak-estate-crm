import { apiGet, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';

interface Office {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  agentsCount: number;
}

interface Agent {
  id: string;
  fullName: string;
  mobile: string;
  isActive: boolean;
  employeeCode: string;
  office: { id: string; name: string };
}

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const profile = await requireProfile();
  const [offices, agents, properties, pending] = await Promise.all([
    apiGet<Office[]>('/offices'),
    apiGet<Agent[]>('/agents'),
    apiGet<{ total: number }>('/properties?pageSize=1'),
    apiGet<{ total: number }>('/properties?pageSize=1&status=pending_review'),
  ]);

  const activeAgents = agents.filter((agent) => agent.isActive).length;
  const activeOffices = offices.filter((office) => office.isActive).length;

  const cards = [
    { label: 'دفاتر و شعب', value: offices.length, note: `${activeOffices} فعال` },
    { label: 'مشاوران', value: agents.length, note: `${activeAgents} فعال` },
    { label: 'فایل‌های املاک', value: properties.total, note: `${pending.total} در انتظار تأیید` },
    { label: 'مشاوران غیرفعال', value: agents.length - activeAgents, note: 'بدون دسترسی' },
  ];

  return (
    <Shell profile={profile} nav={adminNav('/admin')} active="/admin">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--brand)] font-display">داشبورد مدیریت</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {profile.fullName} — دسترسی: {profile.roleTitle}
          {profile.office ? ` · ${profile.office.name}` : ''}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-[var(--brand)]">{card.value}</p>
            <p className="mt-1 text-xs text-slate-400">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold">آخرین مشاوران ثبت‌شده</h2>
          <div className="flex items-center gap-3 text-xs">
            <a href="/admin/properties" className="text-[var(--brand)] hover:underline">
              فایل‌های املاک
            </a>
            <a href="/admin/agents" className="text-[var(--brand)] hover:underline">
              مدیریت مشاوران
            </a>
          </div>
        </div>
        {agents.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-[var(--muted)]">
            هنوز مشاوری ثبت نشده است. از بخش «مشاوران» اولین مشاور را اضافه کنید.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="data">
              <thead>
                <tr>
                  <th>نام</th>
                  <th>کد مشاور</th>
                  <th>دفتر</th>
                  <th>وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {agents.slice(0, 6).map((agent) => (
                  <tr key={agent.id}>
                    <td className="font-medium">{agent.fullName}</td>
                    <td dir="ltr" className="text-right font-mono text-xs">
                      {agent.employeeCode}
                    </td>
                    <td>{agent.office?.name ?? '—'}</td>
                    <td>
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs ${
                          agent.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {agent.isActive ? 'فعال' : 'غیرفعال'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Shell>
  );
}
