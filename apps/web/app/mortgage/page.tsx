'use client';

import { useState, useMemo } from 'react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

function formatNum(n: number) {
  return n.toLocaleString('fa-IR');
}

export default function MortgagePage() {
  const [price, setPrice] = useState(5_000_000_000);
  const [deposit, setDeposit] = useState(1_000_000_000);
  const [rate, setRate] = useState(24);
  const [years, setYears] = useState(5);

  const result = useMemo(() => {
    const loan = Math.max(0, price - deposit);
    const monthlyRate = rate / 100 / 12;
    const n = years * 12;
    let monthly = 0;
    if (loan > 0 && monthlyRate > 0 && n > 0) {
      monthly = (loan * monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
    } else if (loan > 0 && n > 0) {
      monthly = loan / n;
    }
    const total = monthly * n;
    const interest = total - loan;
    return { loan, monthly, total, interest };
  }, [price, deposit, rate, years]);

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />
      <section className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--brand)] mb-2">ماشین حساب وام و قسط</h1>
        <p className="text-slate-600 mb-6">محاسبه قسط ماهانه وام مسکن بر اساس قیمت ملک، پیش‌پرداخت و نرخ سود.</p>

        <div className="card p-6 space-y-4">
          <div>
            <label className="text-xs text-slate-500 mb-1 block">قیمت ملک (تومان)</label>
            <input type="number" className="input" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">پیش‌پرداخت (تومان)</label>
            <input type="number" className="input" value={deposit} onChange={(e) => setDeposit(Number(e.target.value))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">نرخ سود سالانه (%)</label>
              <input type="number" className="input" value={rate} onChange={(e) => setRate(Number(e.target.value))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">مدت (سال)</label>
              <input type="number" className="input" value={years} onChange={(e) => setYears(Number(e.target.value))} />
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="card p-5">
            <p className="text-xs text-slate-500">مبلغ وام</p>
            <p className="text-xl font-bold text-[var(--brand)]">{formatNum(result.loan)} تومان</p>
          </div>
          <div className="card p-5">
            <p className="text-xs text-slate-500">قسط ماهانه</p>
            <p className="text-xl font-bold text-[var(--gold)]">{formatNum(Math.round(result.monthly))} تومان</p>
          </div>
          <div className="card p-5">
            <p className="text-xs text-slate-500">کل پرداختی</p>
            <p className="text-xl font-bold text-[var(--brand)]">{formatNum(Math.round(result.total))} تومان</p>
          </div>
          <div className="card p-5">
            <p className="text-xs text-slate-500">کل سود</p>
            <p className="text-xl font-bold text-[var(--danger)]">{formatNum(Math.round(result.interest))} تومان</p>
          </div>
        </div>

        <p className="text-xs text-slate-400 mt-4">
          * محاسبات تقریبی است و برای تصمیم‌گیری نهایی با بانک مشورت کنید.
        </p>
      </section>
      <SiteFooter />
    </main>
  );
}