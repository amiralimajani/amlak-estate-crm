import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

const faqs = [
  { q: 'چگونه می‌توانم درخواست خرید ملک ثبت کنم؟', a: 'از طریق فرم «ثبت درخواست ملک» در صفحه اصلی یا پنل مشتری، درخواست خود را ثبت کنید. مشاوران ما در کمترین زمان با شما تماس خواهند گرفت.' },
  { q: 'آیا خدمات مشاوره رایگان است؟', a: 'بله، مشاوره اولیه و ثبت درخواست کاملاً رایگان است. هزینه‌ها فقط در صورت انعقاد قرارداد محاسبه می‌شود.' },
  { q: 'چگونه می‌توانم ملک خود را برای فروش ثبت کنم؟', a: 'از طریق دکمه «ثبت ملک توسط مالک» در صفحه اصلی، اطلاعات ملک خود را وارد کنید. پس از تأیید مشاور، ملک شما در لیست فایل‌ها قرار می‌گیرد.' },
  { q: 'آیا امکان بازدید آنلاین وجود دارد؟', a: 'بله، بسیاری از فایل‌ها دارای تور مجازی ۳۶۰ درجه هستند که امکان بازدید آنلاین را فراهم می‌کند.' },
  { q: 'چگونه می‌توانم به مشاوران اعتماد کنم؟', a: 'تمام مشاوران ما دارای کد مشاور معتبر و تأییدیه از دفتر املاک هستند. اطلاعات مشاوران در صفحه «مشاوران املاک» قابل مشاهده است.' },
  { q: 'آیا امکان مقایسه فایل‌ها وجود دارد؟', a: 'بله، می‌توانید تا ۴ فایل را به لیست مقایسه اضافه کنید و ویژگی‌های آن‌ها را کنار هم مقایسه کنید.' },
  { q: 'چگونه می‌توانم فایل‌های مورد علاقه را ذخیره کنم؟', a: 'با کلیک روی آیکون قلب در کارت فایل، آن را به لیست علاقه‌مندی‌های خود اضافه کنید. لیست علاقه‌مندی‌ها در پنل مشتری قابل مشاهده است.' },
  { q: 'آیا خدمات رهن و اجاره نیز ارائه می‌شود؟', a: 'بله، ما در زمینه رهن کامل، رهن و اجاره، و اجاره ماهانه خدمات کامل ارائه می‌دهیم.' },
];

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[var(--brand)] font-display">سوالات متداول</h1>
          <p className="mt-2 text-slate-500">پاسخ به سوالات پرتکرار شما</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="card group">
              <summary className="flex items-center justify-between cursor-pointer p-5 font-medium text-[var(--brand)]">
                <span>{faq.q}</span>
                <span className="text-[var(--gold)] group-open:rotate-180 transition">▼</span>
              </summary>
              <div className="px-5 pb-5 text-slate-600 leading-7 border-t border-slate-100 pt-3">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}