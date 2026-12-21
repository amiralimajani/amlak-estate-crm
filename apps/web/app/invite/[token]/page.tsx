'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

export default function InvitePage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = params?.token ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (password !== confirm) {
      setError('رمز عبور و تکرار آن یکسان نیست.');
      return;
    }
    setLoading(true);
    setError(null);

    const res = await fetch('/api/invite', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data?.message ?? 'تعیین رمز ناموفق بود.');
      return;
    }
    router.replace('/crm');
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="card w-full max-w-md space-y-4 p-8">
        <h1 className="text-lg font-bold">تعیین رمز عبور</h1>
        <p className="text-sm text-[var(--muted)]">
          برای فعال‌سازی حساب مشاور، یک رمز عبور حداقل ۸ کاراکتری انتخاب کنید.
        </p>

        <div>
          <label className="mb-1 block text-xs font-medium">رمز عبور</label>
          <input
            type="password"
            className="input text-left"
            dir="ltr"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">تکرار رمز عبور</label>
          <input
            type="password"
            className="input text-left"
            dir="ltr"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            minLength={8}
            required
          />
        </div>

        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button className="btn btn-primary w-full" disabled={loading || !token}>
          {loading ? 'در حال ثبت…' : 'فعال‌سازی حساب'}
        </button>
      </form>
    </main>
  );
}
