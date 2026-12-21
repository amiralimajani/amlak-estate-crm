'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError('رمز عبور و تکرار آن یکسان نیست.');
      return;
    }
    setSaving(true);
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fullName, mobile, password }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data?.message ?? 'ثبت‌نام ناموفق بود.');
      return;
    }
    router.push('/panel');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block text-xs font-medium">
        نام و نام خانوادگی
        <input
          className="input mt-1"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
          minLength={3}
        />
      </label>
      <label className="block text-xs font-medium">
        شماره موبایل
        <input
          className="input mt-1 text-left"
          dir="ltr"
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          placeholder="09121234567"
          required
        />
      </label>
      <label className="block text-xs font-medium">
        رمز عبور (حداقل ۸ کاراکتر)
        <input
          type="password"
          className="input mt-1 text-left"
          dir="ltr"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />
      </label>
      <label className="block text-xs font-medium">
        تکرار رمز عبور
        <input
          type="password"
          className="input mt-1 text-left"
          dir="ltr"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          minLength={8}
          required
        />
      </label>
      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
      <button className="btn btn-primary w-full" disabled={saving}>
        {saving ? 'در حال ثبت‌نام…' : 'ساخت حساب کاربری'}
      </button>
      <p className="text-center text-xs text-slate-500">
        حساب دارید؟{' '}
        <Link href="/login" className="text-[var(--brand)] hover:underline">
          وارد شوید
        </Link>
      </p>
    </form>
  );
}
