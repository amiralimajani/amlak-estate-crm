'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') ?? '/admin';

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch('/api/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ mobile, password }),
    });

    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data?.message ?? 'ورود ناموفق بود.');
      return;
    }

    const role = data?.user?.role as string | undefined;
    const target = next !== '/admin' ? next : role === 'AGENT' ? '/crm' : role === 'CUSTOMER' ? '/panel' : '/admin';
    router.replace(target);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="mobile" className="mb-1 block text-sm font-medium">
          شماره موبایل
        </label>
        <input
          id="mobile"
          name="mobile"
          inputMode="tel"
          dir="ltr"
          className="input text-left"
          placeholder="0912xxxxxxx"
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">
          رمز عبور
        </label>
        <input
          id="password"
          name="password"
          type="password"
          dir="ltr"
          className="input text-left"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-primary w-full" disabled={loading}>
        {loading ? 'در حال ورود…' : 'ورود به سامانه'}
      </button>
    </form>
  );
}
