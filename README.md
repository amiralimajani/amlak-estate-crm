# Estate Platform — Real-estate CRM

> Full-stack real-estate platform and CRM for agencies and brokers.
> **Backend:** FastAPI + SQLAlchemy + PostgreSQL · **Frontend:** Next.js 15 (App Router) + Tailwind + React 19 · **UI:** Persian, RTL.

**Implemented:** auth and roles (admin / office manager / agent / customer), offices and agents,
property files with status workflow and media, areas and amenities catalog,
lead CRM with follow-up timeline and Jalali date picker, agent onboarding with an approval queue,
and a customer panel. **Not yet implemented:** public site, visits and contracts, commissions,
notifications, reports and exports.

---

# سامانه هوشمند املاک و CRM

مونوریپو پروژه: بک‌اند **Python (FastAPI)** + فرانت‌اند **Next.js (RTL)** + **PostgreSQL**.

> وضعیت: فاز ۱ (زیرساخت، احراز هویت، نقش‌ها، دفاتر و مشاوران)، فاز ۲ (فایل‌های املاک، رسانه،
> کاتالوگ) و فاز ۳ (CRM لیدها، پنل مشاور، ثبت‌نام مشتری، درخواست مشاور شدن و صف تأیید مدیر)
> پیاده‌سازی و تست شده‌اند.
> فازهای ۴ تا ۷ (سایت عمومی، بازدید/قرارداد، گزارش‌ها) هنوز پیاده‌سازی نشده‌اند و
> در رابط کاربری صریحاً «به‌زودی» علامت خورده‌اند.

## ساختار

```
apps/
  api/        بک‌اند FastAPI + SQLAlchemy (پورت 3001)
    app/      main.py، models.py، routers/، services.py، seed.py، cli.py
    scripts/  smoke.py (فاز ۱)، smoke_phase2.py (فاز ۲)، smoke_phase3.py (فاز ۳)
    uploads/  رسانه املاک در توسعه (در .gitignore)
  web/        Next.js 15 App Router، Tailwind، RTL (پورت 3000)
tools/        pg-dev.mjs (PostgreSQL محلی)
```

## پیش‌نیاز

- Python 3.12+
- Node.js 20+
- پکیج‌های PostgreSQL برای توسعه (از طریق npm نصب می‌شود؛ در ویندوز: `@embedded-postgres/windows-x64`)

## راه‌اندازی (بار اول)

```bash
# 1) وابستگی‌های فرانت + باینری PostgreSQL
npm install

# 2) محیط پایتون
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r apps/api/requirements.txt   # لینوکس: .venv/bin/python

# 3) دیتابیس محلی (در یک ترمینال جدا، روشن بماند)
npm run db:dev

# 4) ساخت جداول + داده‌های پایه (ترمینال دیگر)
npm run db:init
```

## اجرا

```bash
npm run api:dev     # http://127.0.0.1:3001/api/v1  (مستندات: /api/v1/docs)
npm run dev:web     # http://127.0.0.1:3000
```

## حساب پیش‌فرض

| نقش | موبایل | رمز |
|---|---|---|
| مدیر کل | `09120000000` | `Admin@12345` |
| مشاور (نمونه، از مسیر تأیید درخواست ساخته شده) | `09121234567` | `Agent@12345` |
| مشتری (نمونه، از فرم ثبت‌نام) | `09121112233` | `User@12345` |

برای تغییر، پیش از `npm run db:init` مقدارهای `SEED_ADMIN_MOBILE` و `SEED_ADMIN_PASSWORD` را در `apps/api/.env` تنظیم کنید.
مشاوران جدید توسط مدیر کل ساخته می‌شوند و لینک تعیین رمز (`/invite/<token>`) در پاسخ API برمی‌گردد
(در حالت `SMS_DRIVER=dev`؛ در تولید باید از طریق پیامک ارسال شود).

## آزمایش

```bash
npm run smoke            # ۳۱ بررسی: ورود، ساخت دفتر/مشاور، ۴۰۳ دسترسی افقی، انتقال، نشست
npm run smoke:2          # ۳۱ بررسی: کاتالوگ، فایل، گردش وضعیت، رسانه، دسترسی افقی
npm run smoke:3          # ۴۷ بررسی: لید، تکراری‌یابی، گردش وضعیت، پیگیری، تخصیص، درخواست مشاور، پنل مشتری
npm run typecheck:web
npm run build:web
```

## فاز ۲: فایل‌های املاک

صفحات مدیریتی: `/admin/properties` (لیست + فیلتر وضعیت/نوع/جست‌وجو)، `/admin/properties/new`،
`/admin/properties/[id]` (ویرایش، رسانه، اقدامات وضعیت، تاریخچه) و `/admin/settings` (مناطق، محله‌ها، امکانات).

- گردش وضعیت: `draft → pending_review → published` و از آنجا `reserved`/`sold`/`inactive`؛
  برگشت به `draft` برای اصلاح و `pending_review → rejected`. هر تغییر در `PropertyStatusHistory` ثبت می‌شود.
- کد فایل خودکار و یکتا (`F-YYYY-####`)، قیمت هر متر محاسبه‌شده، ماسک شماره مالک برای کاربران بدون مجوز،
  و تاریخچه تغییر به‌همراه نام کاربر.
- محدوده مشاهده: مدیر کل/مدیر دفتر همه فایل‌های دفتر خود را می‌بینند؛ مشاور فقط فایل‌های خودش (`PropertyVisibilityScope`).
- رسانه: آپلود چندبخشی از مسیر `/api/upload` وب به API، سرو از `/media/...`؛ فعلاً روی دیسک محلی
  (`apps/api/uploads`) با لایه `storage.py` که برای S3/MinIO قابل تعویض است. سقف ۱۵ مگابایت تصویر و
  ۲۰۰ مگابایت ویدئو، فقط JPG/PNG/WebP/MP4.

## فاز ۳: CRM لیدها و جذب مشاور

- `/crm` و `/crm/leads` (+`/new` و `/[id]`): مشاور فقط لیدهای خودش را می‌بیند؛ فیلتر و شمارش وضعیت،
  گردش وضعیت کنترل‌شده و Timeline پیگیری‌ها. کد لید خودکار: `L-YY-NNNNN`.
- **فرم کامل ثبت لید** (`LeadForm`): اطلاعات اولیه (کد/تاریخ/ثبت‌کننده خودکار)، نوع مخاطب، نوع درخواست،
  نوع ملک، منطقه/محله، متراژ و خواب، بودجه‌های هوشمند (رهن/اجاره/خرید بر اساس نوع درخواست)، منبع لید
  (همکاری/معرفی/تبلیغات/سوشال با زیرمنوی ایتا/اینستاگرام/سایت/سایر)، تأمین‌کننده فایل، دفتر پیگیر،
  نوع ورود (نیاز مشخص/عمومی)، جست‌وجو و اتصال به کد فایل، کیفیت A+/A/B/C، وضعیت ۹ مرحله‌ای،
  اقدام بعدی، تاریخ پیگیری با **تقویم شمسی** (`JalaliDatePicker` روی `jalaali-js`), نتیجه پیگیری،
  دلیل عدم قرارداد و آپلود چند تصویر با پیش‌نمایش و حذف. تصاویر پس از ثبت به همان کد لید متصل می‌شوند.
- صفحه پرونده لید: نمایش همه فیلدها، ویرایش مشخصات، تغییر وضعیت، تغییر مشاور، ثبت پیگیری،
  گالری تصاویر (افزودن/حذف)، فایل مرتبط و تاریخچه با نام کاربر.
- `/admin/leads` و `/admin/leads/[id]`: همان CRM با دید کل دفتر/سیستم و امکان تخصیص لید به مشاور.
- **درخواست مشاور شدن:** فرم عمومی `/apply` → `POST /public/agent-applications` → صف مدیریت در
  `/admin/applications` → تأیید با انتخاب دفتر و تعیین رمز → همان لحظه حساب مشاور با کد پرسنلی
  (`AG-YY-NNNN`) ساخته می‌شود و متقاضی با شماره + رمز وارد `/crm` می‌شود. رد درخواست همراه یادداشت هم ثبت می‌شود.
- **ثبت‌نام مشتری:** `/register` → `/api/register` → ورود مستقیم به `/panel`؛ مشتری در پنل درخواست ملک
  ثبت می‌کند و همان درخواست به‌صورت لید با منبع `customer_panel` به CRM می‌رود و وضعیتش را می‌بیند.

## مهاجرت دیتابیس در توسعه

`npm run db:init` علاوه بر `create_all`، ستون‌های جدید جدول `leads` را با `ALTER TABLE` (ماژول
`app/migrations.py`) اضافه می‌کند و وضعیت‌های قدیمی (`reserved`/`won`/`lost`) را به گردش جدید نگاشت می‌کند.

## متغیرهای محیطی

`apps/api/.env` (نمونه در `.env.example`): `DATABASE_URL`، `JWT_ACCESS_SECRET`، `JWT_*`، `WEB_ORIGIN`، `SMS_DRIVER`، `SMS_API_KEY`.
`apps/web/.env.local`: `API_URL`.

## نکته‌های محیط توسعه

- PostgreSQL محلی روی `127.0.0.1:55432` اجرا می‌شود و داده‌ها در پوشه موقت سیستم (`estate-pg/data`) نگهداری
  می‌شود؛ چون PostgreSQL روی ویندوز مسیرهای غیر ASCII (مانند `D:\سایت`) را نمی‌پذیرد.
  با `PG_DATA_DIR` می‌توان مسیر دیگری داد.
- پیامک در حالت `SMS_DRIVER=dev` فقط در لاگ API و پاسخ `otp/request` نمایش داده می‌شود؛
  اتصال کاوه‌نگار/SMS.ir در فاز ۷ تکمیل می‌شود.
- ساخت جداول فعلاً با `app/cli.py init` انجام می‌شود (بعد از افزودن مدل‌های جدید یک‌بار اجرا کنید)؛
  مهاجرت‌های نسخه‌دار با Alembic به فاز بعد موکول شده است.
- رسانه در توسعه روی دیسک محلی ذخیره می‌شود؛ برای تولید باید با S3/MinIO جایگزین شود.

## آنچه هنوز پیاده نشده

بازدید/تقویم، قرارداد، کمیسیون، اعلان و پیام، گزارش‌های فردی و خروجی Excel/PDF، کانبان کشیدنی لیدها
و پیوست فایل برای لید. صفحه فایل‌های مخصوص مشاور در `/crm` هم ساخته نشده و مشاور فعلاً به
`/admin/properties` دسترسی ندارد (از `/admin` به `/crm` هدایت می‌شود).
هیچ داده یا آمار ساختگی در رابط کاربری نمایش داده نمی‌شود.
