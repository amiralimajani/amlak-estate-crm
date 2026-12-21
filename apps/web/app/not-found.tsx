import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen grid place-items-center bg-[var(--canvas)] px-4">
      <div className="text-center">
        <p className="text-6xl font-extrabold text-[var(--gold)]">404</p>
        <h1 className="mt-4 text-2xl font-bold text-[var(--brand)]">صفحه یافت نشد</h1>
        <p className="mt-2 text-slate-500">صفحه‌ای که به دنبال آن هستید وجود ندارد یا منتقل شده است.</p>
        <Link href="/" className="btn btn-gold mt-6 inline-block px-6 py-3">بازگشت به خانه</Link>
      </div>
    </main>
  );
}