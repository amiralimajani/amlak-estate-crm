import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/api';
import { crmNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';

export const dynamic = 'force-dynamic';

export default async function CrmPage() {
  const profile = await requireProfile();
  if (profile.role !== 'AGENT' && profile.role !== 'OFFICE_MANAGER' && profile.role !== 'SUPER_ADMIN') {
    redirect('/panel');
  }

  const cards = [
    { label: 'کد مشاور', value: profile.agent?.employeeCode ?? '—', note: 'شناسه داخلی' },
    {
      label: 'سهم کمیسیون',
      value: profile.agent?.commissionSharePct ? `${Number(profile.agent.commissionSharePct)}٪` : '—',
      note: 'قابل تنظیم توسط مدیر',
    },
    { label: 'دفتر', value: profile.office?.name ?? '—', note: 'شعبه فعلی' },
    {
      label: 'وضعیت',
      value: profile.agent?.isAvailable ? 'آماده پذیرش' : 'غیرفعال',
      note: 'در دسترس بودن',
    },
  ];

  return (
    <Shell profile={profile} nav={crmNav()} active="/crm">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--brand)] font-display">داشبورد مشاور</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {profile.fullName} — {profile.roleTitle}
          {profile.office ? ` · ${profile.office.name}` : ''}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-[var(--brand)]">{card.value}</p>
            <p className="mt-1 text-xs text-slate-400">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="card mt-6 p-5">
        <h2 className="text-sm font-semibold">CRM لیدها</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          ثبت، پیگیری و گردش وضعیت لیدها (تماس اول، بازدید، مذاکره، قرارداد و ...) در پنل لیدها.
        </p>
        <a href="/crm/leads" className="btn btn-primary mt-3 !py-1.5 !text-xs">
          ورود به لیدها
        </a>
      </div>
    </Shell>
  );
}
