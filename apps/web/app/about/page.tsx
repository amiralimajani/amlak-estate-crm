import type { Metadata } from 'next';
import SiteHeader from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'درباره ما | املاک شهر ملک',
  description: 'داستان، ارزش‌ها و تیم مشاوران حرفه‌ای املاک شهر ملک.',
};
import SiteFooter from '@/components/SiteFooter';
import { IconScale, IconTrend, IconShield, IconBriefcase, IconPhone, IconHome } from '@/components/Icons';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-5xl px-4 py-8 space-y-12">
        {/* Hero */}
        <section className="text-center">
          <h1 className="text-4xl font-bold text-[var(--brand)] font-display">درباره ما</h1>
          <p className="mt-3 text-slate-500 max-w-2xl mx-auto leading-7">
            املاک شهر ملک با بیش از ۱۰ سال تجربه در زمینه خرید، فروش، رهن و اجاره ملک،
            با بهره‌گیری از فناوری‌های روز و تیم مشاوران حرفه‌ای، بهترین خدمات را به مشتریان ارائه می‌دهد.
          </p>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: '۱۰+', label: 'سال تجربه' },
            { value: '۲۰۰+', label: 'معاملات موفق' },
            { value: '۵۰+', label: 'مشاوران حرفه‌ای' },
            { value: '۵۰۰+', label: 'فایل‌های فعال' },
          ].map((s) => (
            <div key={s.label} className="card p-6 text-center">
              <p className="text-3xl font-bold text-[var(--gold)]">{s.value}</p>
              <p className="text-sm text-slate-500 mt-1">{s.label}</p>
            </div>
          ))}
        </section>

        {/* Story */}
        <section className="card p-8">
          <h2 className="text-2xl font-bold text-[var(--brand)] font-display mb-4">داستان ما</h2>
          <div className="space-y-4 text-slate-600 leading-7">
            <p>
              ما با هدف ایجاد تغییر در صنعت املاک کشور، املاک شهر ملک را تأسیس کردیم.
              هدف ما ارائه تجربه‌ای متفاوت، شفاف و کارآمد در خرید و فروش ملک است.
            </p>
            <p>
              با استفاده از فناوری‌های روز، سیستم CRM پیشرفته، و تیم مشاوران مجرب،
              ما توانسته‌ایم فرآیند خرید و فروش ملک را سریع‌تر، امن‌تر و آسان‌تر کنیم.
            </p>
            <p>
              امروز با بیش از ۵۰ مشاور فعال در سراسر کشور، ما یکی از معتبرترین
              مراکز مشاوره املاک در ایران هستیم.
            </p>
          </div>
        </section>

        {/* Values */}
        <section>
          <h2 className="text-2xl font-bold text-[var(--brand)] font-display mb-6 text-center">ارزش‌های ما</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { Icon: IconScale, title: 'شفافیت', desc: 'اطلاعات کامل و دقیق برای تصمیم‌گیری بهتر' },
              { Icon: IconTrend, title: 'سرعت', desc: 'فرآیند سریع خرید و فروش ملک' },
              { Icon: IconShield, title: 'امنیت', desc: 'تراکنش‌های امن و قانونی' },
              { Icon: IconBriefcase, title: 'تخصص', desc: 'مشاوران مجرب و حرفه‌ای' },
              { Icon: IconPhone, title: 'پشتیبانی', desc: 'پشتیبانی ۲۴/۷ برای مشتریان' },
              { Icon: IconTrend, title: 'رشد', desc: 'همراهی در سرمایه‌گذاری موفق' },
            ].map((v) => (
              <div key={v.title} className="card p-5 text-center">
                <div className="mb-2 flex justify-center text-[var(--gold)]"><v.Icon size={28} /></div>
                <h3 className="font-bold text-[var(--brand)]">{v.title}</h3>
                <p className="text-sm text-slate-500 mt-1">{v.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}