import Link from 'next/link';
import type { Profile } from '@/lib/api';
import { LogoutButton } from './LogoutButton';

export interface NavItem {
  href: string;
  label: string;
  enabled?: boolean;
  hint?: string;
}

export function Shell({
  profile,
  nav,
  active,
  children,
}: {
  profile: Profile;
  nav: NavItem[];
  active: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen md:flex">
      <aside className="md:w-64 md:shrink-0 bg-[var(--brand)] text-white">
        <div className="flex items-center gap-3 p-5">
          <div className="h-10 w-10 rounded-xl bg-[var(--gold)] grid place-items-center font-bold text-[var(--brand)]">م</div>
          <div className="leading-tight">
            <p className="text-sm font-bold">سامانه املاک</p>
            <p className="text-[11px] text-white/60">{profile.roleTitle}</p>
          </div>
        </div>

        <nav className="px-3 pb-4 md:pb-8">
          {nav.map((item) =>
            item.enabled === false ? (
              <span
                key={item.href}
                className="mb-1 flex items-center justify-between rounded-xl px-3 py-2 text-sm text-white/35"
                title="در فازهای بعدی فعال می‌شود"
              >
                {item.label}
                <span className="text-[10px] rounded-md bg-white/10 px-1.5 py-0.5">به‌زودی</span>
              </span>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={`mb-1 flex items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                  active === item.href ? 'bg-white/15 font-semibold' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                {item.label}
                {item.hint && <span className="text-[10px] text-white/50">{item.hint}</span>}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden md:block border-t border-white/10 p-4 text-xs text-white/70">
          <p className="font-medium text-white">{profile.fullName}</p>
          <p dir="ltr" className="text-right font-mono text-[11px]">
            {profile.mobile}
          </p>
          {profile.agent && (
            <p className="mt-1 text-[11px] text-white/50">کد مشاور: {profile.agent.employeeCode}</p>
          )}
          <div className="mt-2">
            <LogoutButton />
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <p className="text-sm font-semibold">{profile.fullName}</p>
          <LogoutButton />
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
