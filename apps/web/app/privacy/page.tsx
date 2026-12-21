import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-3xl font-bold text-[var(--brand)] font-display mb-6">حریم خصوصی</h1>
        <div className="card p-6 prose prose-sm text-slate-600 leading-7 space-y-4">
          <p>حریم خصوصی کاربران برای ما بسیار مهم است. این سند نحوه جمع‌آوری و استفاده از اطلاعات شما را توضیح می‌دهد:</p>
          <h3 className="font-bold text-[var(--brand)]">جمع‌آوری اطلاعات</h3>
          <p>ما اطلاعات شما را تنها در صورت ثبت‌نام یا ثبت درخواست جمع‌آوری می‌کنیم. این اطلاعات شامل نام، شماره تماس و اطلاعات مربوط به درخواست ملک است.</p>
          <h3 className="font-bold text-[var(--brand)]">استفاده از اطلاعات</h3>
          <p>اطلاعات شما صرفاً برای ارائه خدمات سامانه، ارتباط با مشاوران و بهبود خدمات استفاده می‌شود.</p>
          <h3 className="font-bold text-[var(--brand)]">امنیت</h3>
          <p>ما از پروتکل‌های امنیتی پیشرفته برای حفاظت از اطلاعات شما استفاده می‌کنیم.</p>
          <h3 className="font-bold text-[var(--brand)]">اشتراک‌گذاری</h3>
          <p>اطلاعات شما بدون رضایت شما با هیچ شخص ثالثی به اشتراک گذاشته نمی‌شود.</p>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}