import Link from 'next/link';
import { RegisterForm } from '@/components/RegisterForm';

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <h1 className="text-xl font-bold">ثبت‌نام کاربر</h1>
          <p className="mt-1 mb-6 text-sm text-[var(--muted)]">
            با ساخت حساب می‌توانید درخواست ملک ثبت کنید و وضعیت پیگیری آن را ببینید.
          </p>
          <RegisterForm />
        </div>

        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-4 text-xs leading-6 text-slate-500">
          می‌خواهید مشاور شوید؟{' '}
          <Link href="/apply" className="text-[var(--brand)] hover:underline">
            فرم درخواست مشاور شدن
          </Link>{' '}
          را پر کنید؛ پس از تأیید مدیر، حساب CRM برای شما ساخته می‌شود.
        </div>
      </div>
    </main>
  );
}
