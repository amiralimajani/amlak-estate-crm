'use client';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen grid place-items-center bg-[var(--canvas)] px-4">
      <div className="text-center max-w-md">
        <p className="text-5xl font-extrabold text-[var(--danger)]">!</p>
        <h1 className="mt-4 text-2xl font-bold text-[var(--brand)]">خطایی رخ داد</h1>
        <p className="mt-2 text-slate-500 text-sm">{error?.message || 'مشکلی پیش آمد. لطفاً دوباره تلاش کنید.'}</p>
        <button onClick={reset} className="btn btn-gold mt-6 px-6 py-3">تلاش مجدد</button>
      </div>
    </main>
  );
}