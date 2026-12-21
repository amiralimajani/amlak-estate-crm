import Link from 'next/link';
import { Suspense } from 'react';
import { LoginForm } from '@/components/LoginForm';

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <h1 className="text-xl font-bold">ورود به سامانه املاک</h1>
          <p className="mt-1 mb-6 text-sm text-[var(--muted)]">
            ورود مشاوران، مدیران شعبه و مدیر کل با موبایل و رمز عبور انجام می‌شود.
          </p>
          <Suspense fallback={<p className="text-sm text-[var(--muted)]">در حال بارگذاری…</p>}>
            <LoginForm />
          </Suspense>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Link href="/register" className="rounded-xl bg-white px-4 py-3 text-center text-xs font-medium text-[var(--brand)] shadow-sm">
            ثبت‌نام کاربر جدید
          </Link>
          <Link href="/apply" className="rounded-xl bg-white px-4 py-3 text-center text-xs font-medium text-slate-600 shadow-sm">
            درخواست مشاور شدن
          </Link>
        </div>

        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-4 text-xs leading-6 text-slate-500">
          حساب مدیر کل پیش‌فرض (محیط توسعه): <span dir="ltr" className="font-mono">09120000000</span> /
          <span dir="ltr" className="font-mono"> Admin@12345</span>
          <br />
          حساب مشاور نمونه: <span dir="ltr" className="font-mono">09120000001</span> /
          <span dir="ltr" className="font-mono"> Agent@12345</span>
          <br />
          برای تغییر مدیر، متغیرهای <span dir="ltr" className="font-mono">SEED_ADMIN_MOBILE</span> و
          <span dir="ltr" className="font-mono"> SEED_ADMIN_PASSWORD</span> را پیش از seed تنظیم کنید.
        </div>
      </div>
    </main>
  );
}
