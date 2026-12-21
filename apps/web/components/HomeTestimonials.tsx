'use client';

import { useEffect, useState } from 'react';
import { IconStar } from '@/components/Icons';

const TESTIMONIALS = [
  { name: 'دکتر کامران رضایی', role: 'سرمایه‌گذار', rating: 5, quote: 'با املاک شهر ملک پنت‌هاوس رویایی‌ام را پیدا کردم. شفافیت در قرارداد و همراهی تا تحویل کلید، تجربه‌ای بی‌نظیر بود.' },
  { name: 'خانم نگار احمدی', role: 'مدیرعامل', rating: 5, quote: 'فایل‌های اختصاصی آن‌ها املاکی را نشانم داد که هرگز در بازار نبود. حرفه‌ای و قابل اعتماد.' },
  { name: 'مهندس سینا مرادی', role: 'کارآفرین', rating: 5, quote: 'کارشناسی دقیق قیمت باعث شد با اطمینان خرید کنم. تیمی واقعاً متخصص.' },
  { name: 'خانم مریم حسینی', role: 'پزشک', rating: 4, quote: 'از اولین تماس تا تحویل سند، همه چیز بی‌نقص بود. توصیه می‌کنم.' },
];

export default function HomeTestimonials() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % TESTIMONIALS.length), 6000);
    return () => clearInterval(t);
  }, []);

  const t = TESTIMONIALS[index];

  return (
    <section className="py-24 md:py-32 bg-[var(--ivory)]" data-reveal>
      <div className="mx-auto max-w-5xl px-4">
        <div className="text-center mb-12">
          <span className="text-xs tracking-[0.32em] uppercase text-[var(--gold)] font-semibold">Testimonials</span>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold text-[var(--brand)]">رضایت مشتریان ما</h2>
        </div>

        <div className="relative">
          <div className="bg-white rounded-2xl shadow-[var(--shadow-soft)] border border-[var(--border)] p-8 md:p-12 grid md:grid-cols-[auto_1fr] gap-8 items-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-[var(--charcoal)] text-[var(--gold)] text-2xl font-bold border-2 border-[var(--gold)] mx-auto md:mx-0">
              {t.name.charAt(0)}
            </div>
            <div>
              <div className="flex gap-1 mb-3 text-[var(--gold)]" aria-label={`${t.rating} از ۵`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <IconStar key={i} size={16} className={i < t.rating ? 'text-[var(--gold)]' : 'text-[var(--beige)]'} />
                ))}
              </div>
              <p className="text-base md:text-lg leading-8 text-[var(--charcoal)]">«{t.quote}»</p>
              <p className="mt-4 font-bold text-[var(--brand)]">{t.name}</p>
              <p className="text-sm text-[var(--muted)]">{t.role}</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
              className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-[var(--charcoal)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition"
              aria-label="قبلی"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
            <div className="flex gap-2">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all ${i === index ? 'w-8 bg-[var(--gold)]' : 'w-2 bg-[var(--beige)]'}`}
                  aria-label={`اسلاید ${i + 1}`}
                />
              ))}
            </div>
            <button
              onClick={() => setIndex((i) => (i + 1) % TESTIMONIALS.length)}
              className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-[var(--charcoal)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition"
              aria-label="بعدی"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}