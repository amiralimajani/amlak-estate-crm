import type { Metadata } from 'next';
import SiteHeader from '@/components/SiteHeader';

export const metadata: Metadata = {
  title: 'تماس با ما | املاک شهر ملک',
  description: 'راه‌های تماس با املاک شهر ملک و ارسال درخواست.',
};
import SiteFooter from '@/components/SiteFooter';
import { IconMapPin, IconPhone, IconMail, IconClock } from '@/components/Icons';

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[var(--brand)] font-display">تماس با ما</h1>
          <p className="mt-2 text-slate-500">ما همیشه آماده پاسخگویی به شما هستیم</p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Contact info */}
          <div className="space-y-4">
            {[
              { Icon: IconMapPin, title: 'آدرس', value: 'تهران، خیابان ولیعصر، پلاک ۱۲۳' },
              { Icon: IconPhone, title: 'تلفن', value: '۰۹۱۲۰۰۰۰۰۰۰' },
              { Icon: IconMail, title: 'ایمیل', value: 'info@estates.ir' },
              { Icon: IconClock, title: 'ساعات کاری', value: 'شنبه تا پنجشنبه: ۹ صبح تا ۶ عصر' },
            ].map((c) => (
              <div key={c.title} className="card p-5 flex items-center gap-4">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--gold)]/10 text-[var(--gold)]">
                  <c.Icon size={24} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--brand)]">{c.title}</p>
                  <p className="text-sm text-slate-600">{c.value}</p>
                </div>
              </div>
            ))}

            {/* Map placeholder */}
            <div className="card h-48 grid place-items-center bg-slate-100 text-slate-400">
              نقشه
            </div>
          </div>

          {/* Contact form */}
          <div className="card p-6">
            <h2 className="text-lg font-bold text-[var(--brand)] mb-4">ارسال پیام</h2>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">نام و نام خانوادگی</label>
                <input className="input w-full" placeholder="نام خود را وارد کنید" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">شماره تماس</label>
                <input className="input w-full" placeholder="۰۹xxxxxxxxx" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ایمیل</label>
                <input className="input w-full" placeholder="example@email.com" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">پیام</label>
                <textarea className="input w-full h-24" placeholder="پیام خود را بنویسید..." />
              </div>
              <button type="submit" className="btn btn-primary w-full">ارسال پیام</button>
            </form>
          </div>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}