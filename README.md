<div align="center">

# Amlak — Real-Estate CRM & Agency Platform

**Full-stack real-estate platform and CRM for agencies and brokers.**
Property files · Lead pipeline · Agent onboarding · Customer panel · Persian/RTL

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white)](https://www.python.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

[Overview](#overview) · [Features](#features) · [Tech stack](#tech-stack) · [Quick start](#quick-start) · [Tests](#tests) · [Roadmap](#roadmap) · [فارسی](#سامانه-هوشمند-املاک-و-crm)

</div>

---

## Overview

Amlak is a monorepo for real-estate agencies and brokers. It has a **FastAPI + PostgreSQL** backend and a **Next.js 15 (RTL)** frontend. Roles are strict: admin, office manager, agent and customer. Every query is scoped so an agent sees only their own leads and property files.

| | |
| --- | --- |
| **Backend** | FastAPI + SQLAlchemy + PostgreSQL |
| **Frontend** | Next.js 15 (App Router) + Tailwind + React 19 |
| **UI** | Persian, RTL |

## Status

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Infrastructure, authentication, roles, offices and agents | ✅ Implemented and tested |
| 2 | Property files, media, catalog (areas, neighborhoods, amenities) | ✅ Implemented and tested |
| 3 | Lead CRM, agent panel, customer sign-up, agent applications and approval queue | ✅ Implemented and tested |
| 4–7 | Public site, visits and contracts, commissions, notifications, reports and exports | ⏳ Planned — clearly marked "soon" in the UI |

## Features

### Phase 1 — Foundation
- Authentication and roles: admin / office manager / agent / customer
- Offices and agents management
- Strict data scoping: horizontal access checks (403) tested in the smoke suites

### Phase 2 — Property files
- Admin pages: `/admin/properties` (list + status/type filter + search), `/admin/properties/new`, `/admin/properties/[id]` (edit, media, status actions, history), `/admin/settings` (areas, neighborhoods, amenities)
- Status workflow: `draft → pending_review → published`, then `reserved` / `sold` / `inactive`; back to `draft` for edits; `pending_review → rejected`. Every change is recorded in `PropertyStatusHistory`
- Automatic unique file code (`F-YYYY-####`), calculated price per meter, owner phone masked for users without permission, change history with user name
- Visibility scope: admin / office manager see all files of their office; an agent sees only their own (`PropertyVisibilityScope`)
- Media: multipart upload through the web `/api/upload` proxy, served from `/media/...`; local disk in development (`apps/api/uploads`) behind a `storage.py` layer that can be swapped for S3/MinIO. Limits: 15 MB images and 200 MB video; only JPG/PNG/WebP/MP4

### Phase 3 — Lead CRM and agent acquisition
- `/crm` and `/crm/leads` (+ `/new` and `/[id]`): an agent sees only their own leads; status filter and counts; controlled status workflow; follow-up timeline. Automatic lead code: `L-YY-NNNNN`
- **Full lead form** (`LeadForm`): auto code/date/creator, contact type, request type, property type, area/neighborhood, size and rooms, smart budgets (deposit/rent/buy based on request type), lead source (referral/ads/social with Eitaa/Instagram/website/other sub-menu), file provider, follow-up office, entry type (specific/general), search and link to a property file code, quality A+/A/B/C, 9-stage status, next action, follow-up date with **Jalali calendar** (`JalaliDatePicker` on `jalaali-js`), follow-up result, no-contract reason, and multiple image upload with preview and delete
- Lead file page: all fields, edit details, change status, reassign agent, log follow-up, image gallery (add/remove), linked property file and history with user names
- `/admin/leads` and `/admin/leads/[id]`: the same CRM with office/system-wide view and lead assignment to agents
- **Become an agent:** public form `/apply` → `POST /public/agent-applications` → approval queue at `/admin/applications` → approve with office and password → an agent account with personnel code (`AG-YY-NNNN`) is created immediately and the applicant signs in to `/crm` with phone + password. Rejections are stored with a note
- **Customer sign-up:** `/register` → `/api/register` → direct sign-in to `/panel`; the customer submits property requests and sees their status. Each request goes to the CRM as a lead with source `customer_panel`

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Python 3.12+, FastAPI, SQLAlchemy, PostgreSQL |
| Frontend | Next.js 15 (App Router), React 19, Tailwind CSS, TypeScript |
| UI | Persian, RTL, Jalali dates (`jalaali-js`) |
| Dev tooling | Node scripts for embedded PostgreSQL, Python smoke suites |

## Structure

```
apps/
  api/        FastAPI + SQLAlchemy backend (port 3001)
    app/      main.py, models.py, routers/, services.py, seed.py, cli.py
    scripts/  smoke.py (phase 1), smoke_phase2.py (phase 2), smoke_phase3.py (phase 3)
    uploads/  property media in development (in .gitignore)
  web/        Next.js 15 App Router, Tailwind, RTL (port 3000)
tools/        pg-dev.mjs (local PostgreSQL)
```

## Prerequisites

- Python 3.12+
- Node.js 20+
- PostgreSQL dev packages (installed through npm; on Windows: `@embedded-postgres/windows-x64`)

## Quick start

```bash
# 1) Frontend dependencies + PostgreSQL binary
npm install

# 2) Python environment
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r apps/api/requirements.txt   # Linux: .venv/bin/python

# 3) Local database (keep running in a separate terminal)
npm run db:dev

# 4) Create tables + seed data (another terminal)
npm run db:init
```

## Run

```bash
npm run api:dev     # http://127.0.0.1:3001/api/v1  (docs: /api/v1/docs)
npm run dev:web     # http://127.0.0.1:3000
```

## Default accounts

| Role | Mobile | Password |
| --- | --- | --- |
| Super admin | `09120000000` | `Admin@12345` |
| Agent (sample, created via the approval flow) | `09121234567` | `Agent@12345` |
| Customer (sample, created from the sign-up form) | `09121112233` | `User@12345` |

To change them, set `SEED_ADMIN_MOBILE` and `SEED_ADMIN_PASSWORD` in `apps/api/.env` before `npm run db:init`.
New agents are created by the super admin and an invite link (`/invite/<token>`) is returned in the API response (in `SMS_DRIVER=dev` mode; in production it must be sent by SMS).

## Tests

```bash
npm run smoke            # 31 checks: login, office/agent creation, 403 horizontal access, transfer, session
npm run smoke:2          # 31 checks: catalog, file, status workflow, media, horizontal access
npm run smoke:3          # 47 checks: lead, duplicate detection, status workflow, follow-up, assignment, agent application, customer panel
npm run typecheck:web
npm run build:web
```

## Database migration in development

`npm run db:init` runs `create_all` and also adds new `leads` table columns with `ALTER TABLE` (`app/migrations.py`) and maps old statuses (`reserved`/`won`/`lost`) to the new workflow.

## Environment variables

- `apps/api/.env` (sample in `.env.example`): `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_*`, `WEB_ORIGIN`, `SMS_DRIVER`, `SMS_API_KEY`
- `apps/web/.env.local`: `API_URL`

## Development notes

- Local PostgreSQL runs on `127.0.0.1:55432` and stores data in the system temp folder (`estate-pg/data`), because PostgreSQL on Windows rejects non-ASCII paths (such as `D:\سایت`). Set `PG_DATA_DIR` to change it.
- In `SMS_DRIVER=dev`, SMS codes are only printed in the API log and the `otp/request` response. Kavenegar / SMS.ir integration is planned for phase 7.
- Tables are created with `app/cli.py init` (run it once after adding new models). Versioned Alembic migrations are deferred to the next phase.
- Media is stored on local disk in development; production should use S3/MinIO.

## Roadmap

Not yet implemented:

- Public site, visits and calendar, contracts, commissions
- Notifications and messages, individual reports, Excel/PDF exports
- Drag-and-drop lead Kanban, file attachments on leads
- A dedicated agent property page under `/crm` (agents currently do not access `/admin/properties`; they are redirected from `/admin` to `/crm`)

No fake data or statistics are shown in the UI.

---

<div dir="rtl">

# سامانه هوشمند املاک و CRM

مونوریپو پروژه: بک‌اند **Python (FastAPI)** + فرانت‌اند **Next.js (RTL)** + **PostgreSQL**.
> وضعیت: فاز ۱ (زیرساخت، احراز هویت، نقش‌ها، دفاتر و مشاوران)، فاز ۲ (فایل‌های املاک، رسانه، کاتالوگ) و فاز ۳ (CRM لیدها، پنل مشاور، ثبت‌نام مشتری، درخواست مشاور شدن و صف تأیید مدیر) پیاده‌سازی و تست شده‌اند.
> فازهای ۴ تا ۷ (سایت عمومی، بازدید/قرارداد، گزارش‌ها) هنوز پیاده‌سازی نشده‌اند و در رابط کاربری صریحاً «به‌زودی» علامت خورده‌اند.

## امکانات

- **احراز هویت و نقش‌ها:** مدیر کل، مدیر دفتر، مشاور و مشتری؛ دسترسی‌ها دقیق و محدود به داده‌های خود فرد.
- **فایل‌های املاک:** کد خودکار (`F-YYYY-####`)، قیمت هر متر، گردش وضعیت (پیش‌نویس، در انتظار تأیید، منتشرشده، رزرو، فروخته‌شده، غیرفعال)، تاریخچه تغییرات، ماسک شماره مالک و آپلود تصویر/ویدئو.
- **CRM لیدها:** فرم کامل لید با تقویم شمسی، کد خودکار (`L-YY-NNNNN`)، گردش وضعیت ۹ مرحله‌ای، پیگیری و تاریخچه، جست‌وجوی لید تکراری و اتصال به فایل ملک.
- **جذب مشاور:** فرم عمومی `/apply`، صف تأیید در `/admin/applications` و ساخت خودکار حساب مشاور با کد پرسنلی (`AG-YY-NNNN`).
- **پنل مشتری:** ثبت‌نام در `/register`، ثبت درخواست ملک و پیگیری وضعیت؛ درخواست به‌صورت لید با منبع `customer_panel` به CRM می‌رود.

## راه‌اندازی سریع

```bash
# ۱) وابستگی‌های فرانت + باینری PostgreSQL
npm install

# ۲) محیط پایتون
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r apps/api/requirements.txt   # لینوکس: .venv/bin/python

# ۳) دیتابیس محلی (در یک ترمینال جدا روشن بماند)
npm run db:dev

# ۴) ساخت جداول + داده‌های پایه
npm run db:init
```

## اجرا

```bash
npm run api:dev     # http://127.0.0.1:3001/api/v1  (مستندات: /api/v1/docs)
npm run dev:web     # http://127.0.0.1:3000
```

## حساب‌های پیش‌فرض

| نقش | موبایل | رمز |
|---|---|---|
| مدیر کل | `09120000000` | `Admin@12345` |
| مشاور (نمونه) | `09121234567` | `Agent@12345` |
| مشتری (نمونه) | `09121112233` | `User@12345` |

## آزمایش

```bash
npm run smoke            # ۳۱ بررسی فاز ۱
npm run smoke:2          # ۳۱ بررسی فاز ۲
npm run smoke:3          # ۴۷ بررسی فاز ۳
npm run typecheck:web
npm run build:web
```

## متغیرهای محیطی

`apps/api/.env` (نمونه در `.env.example`): `DATABASE_URL`، `JWT_ACCESS_SECRET`، `JWT_*`، `WEB_ORIGIN`، `SMS_DRIVER`، `SMS_API_KEY`.
`apps/web/.env.local`: `API_URL`.

## نکته‌های محیط توسعه

- PostgreSQL محلی روی `127.0.0.1:55432` اجرا می‌شود و داده‌ها در پوشه موقت سیستم (`estate-pg/data`) نگهداری می‌شود؛ چون PostgreSQL روی ویندوز مسیرهای غیر ASCII (مانند `D:\سایت`) را نمی‌پذیرد. با `PG_DATA_DIR` می‌توان مسیر دیگری داد.
- پیامک در حالت `SMS_DRIVER=dev` فقط در لاگ API و پاسخ `otp/request` نمایش داده می‌شود؛ اتصال کاوه‌نگار/SMS.ir در فاز ۷ تکمیل می‌شود.
- ساخت جداول فعلاً با `app/cli.py init` انجام می‌شود؛ مهاجرت‌های نسخه‌دار با Alembic به فاز بعد موکول شده است.
- رسانه در توسعه روی دیسک محلی ذخیره می‌شود؛ برای تولید باید با S3/MinIO جایگزین شود.

## آنچه هنوز پیاده نشده

بازدید/تقویم، قرارداد، کمیسیون، اعلان و پیام، گزارش‌های فردی و خروجی Excel/PDF، کانبان کشیدنی لیدها و پیوست فایل برای لید. صفحه فایل‌های مخصوص مشاور در `/crm` هم ساخته نشده و مشاور فعلاً به `/admin/properties` دسترسی ندارد. هیچ داده یا آمار ساختگی در رابط کاربری نمایش داده نمی‌شود.

</div>

---

<div align="center">

Built by **[Amirali Majani](https://github.com/amiralimajani)** · Founder of [MR.AI](https://amiralimajani.ir)

⭐ If this project helps you, a star is a good thank-you.

</div>
