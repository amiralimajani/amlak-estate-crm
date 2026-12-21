import Link from 'next/link';
import { apiGet } from '@/lib/api';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

interface Agent {
  id: string;
  fullName: string;
  mobile: string;
  employeeCode: string;
  isActive: boolean;
  office: { id: string; name: string };
  commissionSharePct: number | null;
  isAvailable: boolean;
}

export default async function AgentsPage() {
  const agents = await apiGet<Agent[]>('/agents').catch(() => []);

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[var(--brand)] font-display">مشاوران املاک</h1>
          <p className="mt-2 text-slate-500">تیم مشاوران حرفه‌ای ما آماده خدمت‌رسانی به شما هستند</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {agents.filter((a) => a.isActive).map((agent) => (
            <div key={agent.id} className="card p-5 text-center hover:border-[var(--gold)] transition">
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[var(--brand)] to-[var(--brand-light)] text-2xl font-bold text-white mb-3">
                {agent.fullName.charAt(0)}
              </div>
              <h3 className="font-bold text-[var(--brand)]">{agent.fullName}</h3>
              <p className="text-xs text-slate-500 mt-1">{agent.office?.name ?? '—'}</p>
              <p className="text-xs text-slate-400 mt-1">کد: {agent.employeeCode}</p>
              <div className="mt-3 flex items-center justify-center gap-1 text-sm text-[var(--gold)]">
                {'★'.repeat(4)}{'☆'.repeat(1)}
              </div>
              <div className="mt-4 flex gap-2">
                <a href={`tel:${agent.mobile}`} className="btn btn-primary text-xs flex-1">تماس</a>
                <a href={`https://wa.me/98${agent.mobile.slice(1)}`} className="btn btn-gold text-xs flex-1">واتساپ</a>
              </div>
              <Link href={`/agents/${agent.id}`} className="mt-2 block text-xs text-[var(--gold)] hover:underline">
                مشاهده پروفایل →
              </Link>
            </div>
          ))}
          {agents.filter((a) => a.isActive).length === 0 && (
            <div className="col-span-full card p-12 text-center text-slate-500">
              مشاوری یافت نشد.
            </div>
          )}
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}