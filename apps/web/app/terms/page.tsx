import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-3xl font-bold text-[var(--brand)] font-display mb-6">قوانین و مقررات</h1>
        <div className="card p-6 prose prose-sm text-slate-600 leading-7 space-y-4">
          <p>استفاده از این سامانه به معنای پذیرش تمامی قوانین و مقررات زیر است:</p>
          <h3 className="font-bold text-[var(--brand)]">۱. ثبت‌نام و حساب کاربری</h3>
          <p>کاربر موظف است اطلاعات صحیح و کامل خود را وارد کند. هرگونه سوءاستفاده از حساب کاربری موجب مسدود شدن آن خواهد شد.</p>
          <h3 className="font-bold text-[var(--brand)]">۲. ثبت فایل</h3>
          <p>ثبت‌کننده فایل مسئول صحت اطلاعات وارد شده است. فایل‌های خلاف واقع حذف خواهند شد.</p>
          <h3 className="font-bold text-[var(--brand)]">۳. حریم خصوصی</h3>
          <p>اطلاعات کاربران محرمانه بوده و فقط در چارچوب خدمات سامانه استفاده می‌شود.</p>
          <h3 className="font-bold text-[var(--brand)]">۴. مسئولیت</h3>
          <p>املاک شهر ملک صرفاً بستری برای ارتباط خریداران و فروشندگان است و مسئولیت معاملات بر عهده طرفین است.</p>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}