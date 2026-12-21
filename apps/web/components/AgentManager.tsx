'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export interface AgentRow {
  id: string;
  employeeCode: string;
  fullName: string;
  mobile: string;
  isActive: boolean;
  lastLoginAt: string | null;
  office: { id: string; name: string };
  commissionSharePct: string | null;
  isAvailable: boolean;
}

export interface OfficeOption {
  id: string;
  name: string;
  isActive: boolean;
}

async function call(path: string, method: 'POST' | 'PATCH', body?: unknown) {
  const res = await fetch(`/api/proxy/${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message ?? 'عملیات ناموفق بود.');
  return data;
}

export function AgentManager({
  agents,
  offices,
  canManage,
  canTransfer,
  defaultOfficeId,
}: {
  agents: AgentRow[];
  offices: OfficeOption[];
  canManage: boolean;
  canTransfer: boolean;
  defaultOfficeId?: string;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [invite, setInvite] = useState<{ name: string; token: string } | null>(null);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [officeId, setOfficeId] = useState(defaultOfficeId ?? offices[0]?.id ?? '');
  const [share, setShare] = useState('40');
  const [saving, setSaving] = useState(false);

  async function onCreate(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setInvite(null);
    try {
      const created = await call('agents', 'POST', {
        fullName,
        mobile,
        officeId,
        commissionSharePct: Number(share),
      });
      if (created?.invite?.token) {
        setInvite({ name: created.fullName, token: created.invite.token });
      }
      setFullName('');
      setMobile('');
      setShowForm(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت مشاور ناموفق بود.');
    } finally {
      setSaving(false);
    }
  }

  async function onToggle(agent: AgentRow) {
    setBusyId(agent.id);
    setError(null);
    try {
      await call(`agents/${agent.id}/${agent.isActive ? 'deactivate' : 'activate'}`, 'POST');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'عملیات ناموفق بود.');
    } finally {
      setBusyId(null);
    }
  }

  async function onTransfer(agent: AgentRow, targetOfficeId: string) {
    if (!targetOfficeId || targetOfficeId === agent.office.id) return;
    setBusyId(agent.id);
    setError(null);
    try {
      await call(`agents/${agent.id}/transfer`, 'POST', { officeId: targetOfficeId });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'انتقال ناموفق بود.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">{agents.length} مشاور در دسترس این نمای</p>
        {canManage && (
          <button type="button" className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
            {showForm ? 'بستن فرم' : 'ثبت مشاور جدید'}
          </button>
        )}
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {invite && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          حساب «{invite.name}» ساخته شد. لینک تعیین رمز (فقط یک‌بار نمایش داده می‌شود):
          <a href={`/invite/${invite.token}`} className="mx-1 font-mono text-xs underline">
            /invite/{invite.token.slice(0, 12)}…
          </a>
        </div>
      )}

      {showForm && canManage && (
        <form onSubmit={onCreate} className="card grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">نام و نام خانوادگی</label>
            <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">شماره موبایل</label>
            <input
              className="input text-left"
              dir="ltr"
              inputMode="tel"
              placeholder="0912xxxxxxx"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">دفتر / شعبه</label>
            <select className="input" value={officeId} onChange={(e) => setOfficeId(e.target.value)} required>
              {offices
                .filter((office) => office.isActive)
                .map((office) => (
                  <option key={office.id} value={office.id}>
                    {office.name}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">سهم کمیسیون مشاور (٪)</label>
            <input
              className="input text-left"
              dir="ltr"
              type="number"
              min={0}
              max={100}
              value={share}
              onChange={(e) => setShare(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <button className="btn btn-primary" disabled={saving || !officeId}>
              {saving ? 'در حال ثبت…' : 'ثبت مشاور و ساخت حساب'}
            </button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="data">
          <thead>
            <tr>
              <th>نام</th>
              <th>کد</th>
              <th>موبایل</th>
              <th>دفتر</th>
              <th>سهم</th>
              <th>وضعیت</th>
              <th>CRM</th>
              <th>اقدام</th>
            </tr>
          </thead>
          <tbody>
            {agents.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-sm text-[var(--muted)]">
                  مشاوری یافت نشد.
                </td>
              </tr>
            )}
            {agents.map((agent) => (
              <tr key={agent.id}>
                <td className="font-medium">{agent.fullName}</td>
                <td dir="ltr" className="text-right font-mono text-xs">
                  {agent.employeeCode}
                </td>
                <td dir="ltr" className="text-right font-mono text-xs">
                  {agent.mobile}
                </td>
                <td>{agent.office?.name ?? '—'}</td>
                <td>{agent.commissionSharePct ? `${Number(agent.commissionSharePct)}٪` : '—'}</td>
                <td>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs ${
                      agent.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {agent.isActive ? 'فعال' : 'غیرفعال'}
                  </span>
                </td>
                <td className="text-center">
                  <Link href={`/admin/leads?agentId=${agent.id}`} className="text-xs text-[var(--brand)] hover:underline">
                    ورود به CRM
                  </Link>
                </td>
                <td>
                  <div className="flex flex-wrap items-center gap-2">
                    {canManage && (
                      <button
                        type="button"
                        className="text-xs text-[var(--brand)] hover:underline"
                        disabled={busyId === agent.id}
                        onClick={() => onToggle(agent)}
                      >
                        {agent.isActive ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                      </button>
                    )}
                    {canTransfer && offices.length > 1 && (
                      <select
                        className="rounded-lg border border-slate-200 bg-white px-1 py-0.5 text-xs"
                        value=""
                        disabled={busyId === agent.id}
                        onChange={(e) => onTransfer(agent, e.target.value)}
                      >
                        <option value="">انتقال به…</option>
                        {offices
                          .filter((office) => office.isActive && office.id !== agent.office.id)
                          .map((office) => (
                            <option key={office.id} value={office.id}>
                              {office.name}
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
