import Link from 'next/link';
import { IconMapPin, IconPhone, IconMail, IconClock } from '@/components/Icons';

export default function SiteFooter() {
  return (
    <footer className="bg-[#0A0A0A] text-[var(--gray-light)] mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-lg font-bold">م</div>
              <div className="font-bold">املاک شهر ملک</div>
            </div>
            <p className="text-sm text-white/70 leading-7">
              پیشرو در ارائه خدمات تخصصی املاک، خرید، فروش، رهن و اجاره با بیش از ۱۰ سال تجربه.
            </p>
            <div className="flex gap-3 mt-4">
              {['instagram', 'telegram', 'whatsapp'].map((s) => (
                <a key={s} href="#" className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 hover:bg-white/20 transition text-sm">
                  {s === 'instagram' ? 'IG' : s === 'telegram' ? 'TG' : 'WA'}
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-bold mb-4 text-[var(--gold)]">لینک‌های سریع</h3>
            <ul className="space-y-2 text-sm text-white/70">
              {[
                { label: 'صفحه اصلی', href: '/' },
                { label: 'خرید ملک', href: '/buy' },
                { label: 'فروش ملک', href: '/sell' },
                { label: 'رهن و اجاره', href: '/rent' },
                { label: 'فایل‌های ویژه', href: '/featured' },
                { label: 'مشاوران املاک', href: '/agents' },
                { label: 'وبلاگ', href: '/articles' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white transition">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-bold mb-4 text-[var(--gold)]">خدمات</h3>
            <ul className="space-y-2 text-sm text-white/70">
              {[
                'مشاوره خرید و فروش',
                'ارزیابی ملک',
                'تور مجازی ۳۶۰ درجه',
                'مشاوره حقوقی',
                'سرمایه‌گذاری املاک',
                'مدیریت املاک',
              ].map((s) => (
                <li key={s}>
                  <span className="hover:text-white transition cursor-pointer">{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold mb-4 text-[var(--gold)]">تماس با ما</h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li className="flex items-center gap-2"><IconMapPin size={16} className="text-[var(--gold)]" /> تهران، خیابان ولیعصر، پلاک ۱۲۳</li>
              <li dir="ltr" className="text-right flex items-center gap-2 justify-end"><IconPhone size={16} className="text-[var(--gold)]" /> ۰۹۱۲۰۰۰۰۰۰۰</li>
              <li dir="ltr" className="text-right flex items-center gap-2 justify-end"><IconMail size={16} className="text-[var(--gold)]" /> info@estates.ir</li>
              <li className="flex items-center gap-2"><IconClock size={16} className="text-[var(--gold)]" /> شنبه تا پنجشنبه: ۹ صبح تا ۶ عصر</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-4 flex flex-col sm:flex-row items-center justify-between text-xs text-white/50">
          <p>© ۱۴۰۳ املاک شهر ملک. تمام حقوق محفوظ است.</p>
          <div className="flex gap-4 mt-2 sm:mt-0">
            <Link href="/terms" className="hover:text-white transition">قوانین و مقررات</Link>
            <Link href="/privacy" className="hover:text-white transition">حریم خصوصی</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}