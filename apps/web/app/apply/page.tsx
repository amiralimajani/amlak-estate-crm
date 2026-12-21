import Link from 'next/link';
import { ApplyForm } from '@/components/ApplyForm';
import { API_URL } from '@/lib/api';

export const dynamic = 'force-dynamic';

async function loadOffices(): Promise<{ id: string; name: string }[]> {
  const res = await fetch(`${API_URL}/api/v1/public/offices`, { cache: 'no-store' }).catch(() => null);
  if (!res || !res.ok) return [];
  return (await res.json()) as { id: string; name: string }[];
}

export default async function ApplyPage() {
  const offices = await loadOffices();

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="mb-4">
          <h1 className="text-xl font-bold">درخواست مشاور شدن</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            اطلاعات شما ابتدا برای مدیر ارسال می‌شود. پس از بررسی، مدیر حساب مشاور را می‌سازد و
            شماره ورود و رمز عبور پنل CRM را به شما می‌دهد.
          </p>
        </div>
        <ApplyForm offices={offices} />
        <div className="mt-4 text-center text-xs text-slate-500">
          حساب کاربری دارید؟{' '}
          <Link href="/login" className="text-[var(--brand)] hover:underline">
            ورود به سامانه
          </Link>
        </div>
      </div>
    </main>
  );
}
