'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

interface LeadProperty {
  id: string;
  code: string;
  title: string;
  status: string;
}

interface Lead {
  id: string;
  code: string;
  fullName: string;
  mobile: string;
  status: string;
  dealType: string;
  propertyType: string;
  budgetMin?: number | null;
  budgetMax?: number | null;
  property?: LeadProperty | null;
  propertyCode?: string | null;
  createdAt: string;
}

const STATUS_LABELS: Record<string, string> = {
  new: 'جدید',
  contacted: 'تماس گرفته شد',
  qualified: 'تأیید شده',
  viewing: 'بازدید',
  offer: 'پیشنهاد',
  negotiation: 'مذاکره',
  won: 'نهایی شده',
  lost: 'از دست رفته',
};

export default function MyRequestsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    fetch('/api/proxy/leads/mine')
      .then(async (r) => {
        if (r.status === 401) {
          setUnauth(true);
          return [];
        }
        const data = await r.json().catch(() => []);
        return Array.isArray(data) ? data : [];
      })
      .then((data) => setLeads(data))
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-bold text-[var(--brand)]">درخواست‌های خرید من</h1>
        <p className="mt-1 text-sm text-slate-500">لیدهای ثبت‌شده شما و وضعیت پیگیری آنها.</p>

        {loading ? (
          <p className="mt-6 text-slate-400">در حال بارگذاری…</p>
        ) : unauth ? (
          <div className="mt-6 card p-6 text-center">
            <p className="text-slate-500">برای مشاهده درخواست‌ها باید وارد حساب کاربری خود شوید.</p>
            <Link href="/login" className="mt-3 inline-block btn btn-primary">ورود</Link>
          </div>
        ) : leads.length === 0 ? (
          <div className="mt-6 card p-6 text-center">
            <p className="text-slate-500">هنوز درخواستی ثبت نکرده‌اید.</p>
            <Link href="/properties" className="mt-3 inline-block btn btn-primary">مشاهده املاک</Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {leads.map((lead) => (
              <div key={lead.id} className="card p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[var(--brand)]">{lead.property?.title ?? lead.code}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{lead.code} · {new Date(lead.createdAt).toLocaleDateString('fa-IR')}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {STATUS_LABELS[lead.status] ?? lead.status}
                  </span>
                </div>
                {lead.property?.id && (
                  <Link href={`/properties/${lead.property.id}`} className="mt-2 inline-block text-sm text-[var(--gold)] hover:underline">
                    مشاهده ملک →
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
