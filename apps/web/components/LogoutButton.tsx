'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      className="text-xs text-slate-400 underline-offset-4 hover:text-white hover:underline"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        await fetch('/api/session', { method: 'DELETE' }).catch(() => null);
        router.replace('/login');
        router.refresh();
      }}
    >
      {loading ? 'در حال خروج…' : 'خروج'}
    </button>
  );
}
