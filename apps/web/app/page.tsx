import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { dealLabel, typeLabel, money } from '@/lib/property';
import Tilt3D from '@/components/Tilt3D';
import { IconBuilding, IconVilla, IconLand, IconHammer, IconHome, IconKey, IconScale, IconChart, IconVideo, IconBriefcase, IconTrend, IconShield, IconSearch, IconArea, IconBed, IconBath, IconHeart, IconStar, IconArrowLeft, IconMapPin, IconPhone } from '@/components/Icons';
import Scene3D from '@/components/Scene3D';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import HomeTestimonials from '@/components/HomeTestimonials';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'املاک شهر ملک | خرید، فروش و اجاره ملک',
  description: 'پلتفرم تخصصی املاک: خرید، فروش، رهن و اجاره ملک با تیم مشاوران حرفه‌ای و فایل‌های اختصاصی.',
};

interface PublicProperty {
  id: string;
  code: string;
  slug: string;
  title: string;
  dealType: string;
  propertyType: string;
  region: { id: string; name: string } | null;
  neighborhood: { id: string; name: string } | null;
  address: string | null;
  area: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  priceTotal: number | null;
  deposit: number | null;
  rent: number | null;
  coverUrl: string | null;
  office: { id: string; name: string } | null;
}

const CATEGORIES = [
  { label: 'آپارتمان', Icon: IconBuilding, type: 'residential' },
  { label: 'ویلا', Icon: IconVilla, type: 'villa' },
  { label: 'پنت‌هاوس', Icon: IconBuilding, type: 'residential' },
  { label: 'تجاری', Icon: IconBuilding, type: 'commercial' },
  { label: 'اداری', Icon: IconBriefcase, type: 'office' },
  { label: 'زمین', Icon: IconLand, type: 'land' },
  { label: 'باغ ویلا', Icon: IconVilla, type: 'villa' },
  { label: 'کلنگی', Icon: IconHammer, type: 'residential' },
];

const SERVICES = [
  { Icon: IconHome, title: 'خرید و فروش', desc: 'خرید و فروش ملک با بهترین قیمت' },
  { Icon: IconKey, title: 'رهن و اجاره', desc: 'رهن و اجاره ملک در تمام مناطق' },
  { Icon: IconScale, title: 'مشاوره حقوقی', desc: 'مشاوره حقوقی تخصصی املاک' },
  { Icon: IconChart, title: 'ارزیابی ملک', desc: 'ارزیابی دقیق قیمت ملک' },
  { Icon: IconVideo, title: 'تور مجازی', desc: 'بازدید آنلاین ۳۶۰ درجه' },
  { Icon: IconBriefcase, title: 'مدیریت املاک', desc: 'مدیریت حرفه‌ای املاک شما' },
  { Icon: IconTrend, title: 'سرمایه‌گذاری', desc: 'مشاوره سرمایه‌گذاری در املاک' },
  { Icon: IconShield, title: 'بیمه ملک', desc: 'بیمه جامع املاک' },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const dealType = typeof sp.dealType === 'string' ? sp.dealType : '';
  const propertyType = typeof sp.propertyType === 'string' ? sp.propertyType : '';
  const regionId = typeof sp.regionId === 'string' ? sp.regionId : '';
  const q = typeof sp.q === 'string' ? sp.q : '';

  const params = new URLSearchParams();
  if (dealType) params.set('dealType', dealType);
  if (propertyType) params.set('propertyType', propertyType);
  if (regionId) params.set('regionId', regionId);
  if (q) params.set('q', q);

  // Build a query string preserving current filters, with optional overrides.
  const withParams = (overrides: Record<string, string | undefined> = {}) => {
    const p = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(overrides)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    const s = p.toString();
    return s ? `?${s}` : '';
  };

  const data = await apiGet<{ items: PublicProperty[]; total: number }>(
    `/public/properties?${params.toString()}&pageSize=50`
  ).catch(() => ({ items: [], total: 0 }));

  const regions = await apiGet<{ id: string; name: string }[]>('/public/regions').catch(() => []);

  const featured = data.items.slice(0, 6);

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden text-white min-h-[92vh] flex items-center bg-[var(--charcoal)]">
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 bg-cover bg-center scale-110"
            style={{ backgroundImage: "url('/images/hero.webp')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/90" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
        </div>
        <div className="absolute inset-0 opacity-25 pointer-events-none">
          <Scene3D />
        </div>
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")" }} />

        <div className="relative mx-auto max-w-7xl px-4 py-24 md:py-32 z-10 w-full">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-12 bg-[var(--gold)]" />
              <span className="text-xs tracking-[0.32em] uppercase text-[var(--gold)] font-semibold">Premium Real Estate</span>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-light leading-[1.05] font-display tracking-tight">
              خانه رویاهایتان را
              <br />
              <span className="font-bold text-[var(--gold)]">پیدا کنید</span>
            </h1>
            <p className="mt-6 text-base md:text-lg text-white/75 max-w-xl leading-8">
              با بیش از {data.total || '۵۰۰'} فایل فعال و تیمی از مشاوران حرفه‌ای، مسیر خرید، فروش و اجاره ملک را با ما تجربه کنید.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/properties" className="btn btn-gold px-8 py-3.5 text-sm font-semibold">
                مشاهده املاک
              </Link>
              <Link href="/request/buy" className="btn btn-ghost px-8 py-3.5 text-sm font-semibold border border-white/30 text-white hover:border-[var(--gold)] hover:text-[var(--gold)]">
                ثبت درخواست ملک
              </Link>
            </div>
          </div>


          {/* Stats row */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl">
            {[
              { label: 'فایل‌های فعال', value: data.total || 0 },
              { label: 'مشاوران حرفه‌ای', value: '۵۰+' },
              { label: 'معاملات موفق', value: '۲۰۰+' },
              { label: 'سال تجربه', value: '۱۰+' },
            ].map((s) => (
              <div key={s.label} className="text-center border-t border-white/15 pt-4">
                <p className="text-2xl md:text-3xl font-extrabold text-[var(--gold)]">{s.value}</p>
                <p className="text-xs text-white/70 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-white/60 flex flex-col items-center gap-2 text-[10px] tracking-[0.3em]">
          <span>SCROLL</span>
          <span className="h-8 w-px bg-white/30" />
        </div>
      </section>

      {/* Search panel */}
      <section className="relative z-20 -mt-16 md:-mt-20" data-reveal>
        <div className="mx-auto max-w-5xl px-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-5 md:p-8">
            <div className="flex gap-2 mb-5 overflow-x-auto pb-2">
              {[
                { label: 'همه', value: '' },
                { label: 'خرید', value: 'sale' },
                { label: 'رهن کامل', value: 'rent_full' },
                { label: 'رهن و اجاره', value: 'rent_mortgage' },
                { label: 'تهاتر', value: 'barter' },
              ].map((t) => (
                <Link
                  key={t.label}
                  href={t.value ? `/${withParams({ dealType: t.value })}` : `/${withParams({ dealType: undefined })}`}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                    (dealType || '') === t.value
                      ? 'bg-[var(--brand)] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {t.label}
                </Link>
              ))}
            </div>

            <form method="get" action="/" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">نوع معامله</label>
                <select name="dealType" defaultValue={dealType} className="input">
                  <option value="">همه معاملات</option>
                  <option value="sale">فروش</option>
                  <option value="rent_full">رهن کامل</option>
                  <option value="rent_mortgage">رهن و اجاره</option>
                  <option value="barter">تهاتر</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">نوع ملک</label>
                <select name="propertyType" defaultValue={propertyType} className="input">
                  <option value="">همه موارد</option>
                  <option value="residential">آپارتمان</option>
                  <option value="villa">ویلا</option>
                  <option value="commercial">تجاری</option>
                  <option value="office">اداری</option>
                  <option value="land">زمین</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">منطقه</label>
                <select name="regionId" defaultValue={regionId} className="input">
                  <option value="">همه مناطق</option>
                  {(regions as { id: string; name: string }[]).map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">جستجو</label>
                <input name="q" defaultValue={q} placeholder="جستجو در عنوان، منطقه، کد فایل..." className="input" />
              </div>
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <button type="submit" className="btn btn-gold px-8">
                  <IconSearch className="inline-block align-middle ml-1" size={16} />
                  جستجو
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="py-5 bg-[var(--charcoal)] text-white/70 overflow-hidden border-y border-white/10" data-reveal>
        <div className="marquee-track text-xs tracking-[0.35em] uppercase font-medium">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i} className="flex items-center gap-10 px-6 whitespace-nowrap">
              <span>PREMIUM REAL ESTATE</span>
              <span className="flex items-center gap-1 text-[var(--gold)]">
                <IconStar size={14} className="text-[var(--gold)]" />
                PREMIUM
              </span>
              <span>BUY · SELL · RENT · LEASE</span>
              <span className="flex items-center gap-1 text-[var(--gold)]">
                <IconStar size={14} className="text-[var(--gold)]" />
                LUXURY
              </span>
              <span>TEHRAN · NIAVARAN · ZAFARANIEH</span>
              <span className="flex items-center gap-1 text-[var(--gold)]">
                <IconStar size={14} className="text-[var(--gold)]" />
                ADVISORS
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Properties */}
      <section className="py-20 md:py-28 bg-[var(--canvas)]" data-reveal>
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex items-end justify-between gap-6 mb-12 flex-wrap">
            <div>
              <span className="text-xs tracking-[0.32em] uppercase text-[var(--gold)] font-semibold block mb-3">Properties</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[var(--brand)]">جدیدترین فایل‌های ملکی</h2>
              <p className="mt-2 text-sm text-slate-500">{data.items.length} ملک منتشرشده</p>
            </div>
            <Link
              href={`/properties${withParams()}`}
              className="text-sm text-[var(--gold)] hover:opacity-70 transition font-medium"
            >
              مشاهده همه →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <Tilt3D key={p.id}>
                <Link href={`/properties/${p.slug}`} className="card block overflow-hidden group">
                  <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                    {p.coverUrl ? (
                      <Image src={p.coverUrl} alt={p.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                    ) : (
                      <div className="grid h-full place-items-center text-slate-400">بدون تصویر</div>
                    )}
                    <span className="absolute top-3 right-3 badge badge-navy">{dealLabel(p.dealType)}</span>
                    <button className="absolute top-3 left-3 grid h-9 w-9 place-items-center rounded-full bg-white/85 hover:bg-white text-slate-600 hover:text-rose-500 transition" aria-label="افزودن به علاقه‌مندی">
                      <IconHeart size={16} />
                    </button>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold truncate text-[var(--brand)] text-lg">{p.title || p.region?.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {typeLabel(p.propertyType)}
                      {p.region ? ` · ${p.region.name}` : ''}
                    </p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-slate-600">
                      {p.area && <span className="inline-flex items-center gap-1"><IconArea size={14} /> {p.area} م²</span>}
                      {p.bedrooms && <span className="inline-flex items-center gap-1"><IconBed size={14} /> {p.bedrooms} خواب</span>}
                      {p.bathrooms && <span className="inline-flex items-center gap-1"><IconBath size={14} /> {p.bathrooms}</span>}
                    </div>
                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
                      <span className="text-sm font-bold text-[var(--gold)]">
                        {p.dealType === 'sale' || p.dealType === 'barter'
                          ? `${money(p.priceTotal)} تومان`
                          : p.dealType === 'rent_full'
                          ? `رهن ${money(p.deposit)}`
                          : `رهن ${money(p.deposit)} + اجاره ${money(p.rent)}`}
                      </span>
                      <span className="text-[10px] text-slate-400">کد: {p.code}</span>
                    </div>
                    {p.office && (
                      <p className="mt-2 text-[10px] text-slate-400">مشاور: {p.office.name}</p>
                    )}
                  </div>
                </Link>
              </Tilt3D>
            ))}
            {data.items.length === 0 && (
              <div className="col-span-full card p-12 text-center text-slate-500">
                ملکی یافت نشد.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Showcase */}
      <section className="py-20 md:py-28 bg-[var(--charcoal)] text-white overflow-hidden" data-reveal>
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div>
              <span className="text-xs tracking-[0.32em] uppercase text-[var(--gold)] font-semibold block mb-3">Featured</span>
              <h2 className="text-3xl md:text-5xl font-bold leading-tight">
                ویلای مدرن در نیاوران
              </h2>
              <p className="mt-4 text-white/70 leading-8 max-w-lg">
                ویلایی ۴۵۰ متری با معماری معاصر، استخر اختصاصی، باغ خصوصی و نمای پانوراما. متریال‌های ایتالیایی و سیستم هوشمند.
              </p>
              <ul className="mt-8 flex gap-8 flex-wrap">
                {[
                  { n: '۴۵۰', l: 'متر مربع' },
                  { n: '۴', l: 'اتاق خواب' },
                  { n: '۴', l: 'سرویس' },
                  { n: '۳', l: 'پارکینگ' },
                ].map((s) => (
                  <li key={s.l} className="flex flex-col">
                    <span className="text-2xl md:text-3xl font-bold text-[var(--gold)]">{s.n}</span>
                    <span className="text-xs text-white/60 mt-1">{s.l}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xl font-bold text-[var(--gold)]">۸۵ میلیارد تومان</p>
              <div className="mt-8 flex gap-3">
                <Link href="/properties" className="btn btn-gold px-7 py-3 text-sm font-semibold">مشاهده جزئیات</Link>
                <Link href="/request/buy" className="btn btn-ghost px-7 py-3 text-sm font-semibold border border-white/30 text-white hover:border-[var(--gold)] hover:text-[var(--gold)]">درخواست بازدید</Link>
              </div>
            </div>
            <div className="relative min-h-[420px]">
              <div
                className="absolute top-0 right-0 w-[78%] h-[360px] rounded-2xl bg-cover bg-center shadow-2xl"
                style={{ backgroundImage: "url('/images/showcase.webp')" }}
              />
              <div
                className="absolute bottom-0 left-0 w-[52%] h-[220px] rounded-2xl bg-cover bg-center border-4 border-[var(--charcoal)] shadow-2xl"
                style={{ backgroundImage: "url('/images/p2.webp')" }}
              />
              <span className="absolute top-6 right-6 bg-[var(--gold)] text-[var(--charcoal)] text-[10px] tracking-[0.2em] font-bold px-3 py-1.5 rounded">
                FEATURED
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 md:py-28 bg-white" data-reveal>
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <span className="text-xs tracking-[0.32em] uppercase text-[var(--gold)] font-semibold block mb-3">Categories</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--brand)]">دسته‌بندی املاک</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CATEGORIES.map((c) => (
              <Link
                key={c.label}
                href={`/properties?propertyType=${c.type}`}
                className="card p-6 text-center hover:border-[var(--gold)] transition group"
              >
                <div className="mb-3 flex justify-center text-[var(--gold)] group-hover:scale-110 transition">
                  <c.Icon size={36} />
                </div>
                <p className="font-semibold text-[var(--brand)] group-hover:text-[var(--gold)] transition">{c.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="py-20 md:py-28 bg-[var(--canvas)]" data-reveal>
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <span className="text-xs tracking-[0.32em] uppercase text-[var(--gold)] font-semibold block mb-3">Why Us</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--brand)]">چرا املاک شهر ملک؟</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { Icon: IconShield, title: 'شفافیت', desc: 'اطلاعات کامل و دقیق برای تصمیم‌گیری بهتر' },
              { Icon: IconChart, title: 'کارشناسی', desc: 'ارزیابی دقیق قیمت ملک توسط متخصصان' },
              { Icon: IconKey, title: 'سرعت', desc: 'فرآیند سریع خرید، فروش و اجاره' },
              { Icon: IconScale, title: 'امنیت', desc: 'تراکنش‌های امن و قانونی' },
            ].map((w) => (
              <div key={w.title} className="card p-7 text-center hover:border-[var(--gold)] transition">
                <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full border border-[var(--gold)] text-[var(--gold)]">
                  <w.Icon size={26} />
                </div>
                <h3 className="font-bold text-[var(--brand)] text-lg">{w.title}</h3>
                <p className="text-sm text-slate-500 mt-2 leading-7">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-20 md:py-28 bg-white" data-reveal>
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <span className="text-xs tracking-[0.32em] uppercase text-[var(--gold)] font-semibold block mb-3">Services</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--brand)]">خدمات ما</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {SERVICES.map((s) => (
              <div key={s.title} className="card p-5 text-center hover:border-[var(--gold)] transition">
                <div className="mb-3 flex justify-center text-[var(--gold)]"><s.Icon size={28} /></div>
                <p className="font-semibold text-[var(--brand)] text-sm">{s.title}</p>
                <p className="text-xs text-slate-500 mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats banner */}
      <section className="py-16 bg-gradient-to-r from-[var(--brand)] to-[var(--brand-light)] text-white" data-reveal>
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { label: 'فایل‌های فعال', value: data.total || 0 },
              { label: 'مشاوران حرفه‌ای', value: '۵۰+' },
              { label: 'معاملات موفق', value: '۲۰۰+' },
              { label: 'سال تجربه', value: '۱۰+' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-3xl md:text-4xl font-extrabold text-[var(--gold)]">{s.value}</p>
                <p className="text-sm text-white/70 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HomeTestimonials />

      {/* Contact CTA */}
      <section className="py-20 md:py-28 bg-[var(--canvas)]" data-reveal>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <span className="text-xs tracking-[0.32em] uppercase text-[var(--gold)] font-semibold block mb-3">Contact</span>
          <h2 className="text-2xl md:text-3xl font-bold text-[var(--brand)]">ملک موردنظرتان را پیدا نکردید؟</h2>
          <p className="mt-3 text-slate-600">درخواست خود را ثبت کنید تا مشاوران ما با شما تماس بگیرند.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/request/buy" className="btn btn-gold px-8 py-3">ثبت درخواست ملک</Link>
            <Link href="/submit-property" className="btn btn-outline px-8 py-3">ثبت ملک توسط مالک</Link>
            <a href="tel:09120000000" className="btn btn-ghost px-8 py-3 inline-flex items-center justify-center gap-2">
              <IconPhone size={16} /> تماس مستقیم
            </a>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-[var(--charcoal)] text-white" data-reveal>
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-between gap-8 flex-wrap">
            <div>
              <h2 className="text-xl md:text-2xl font-bold">عضویت در خبرنامه</h2>
              <p className="text-white/60 text-sm mt-1">از جدیدترین فایل‌ها و اخبار املاک باخبر شوید.</p>
            </div>
            <form className="flex gap-2 flex-1 max-w-md" action="mailto:info@amlakcity.ir" method="post" encType="text/plain">
              <label htmlFor="newsletter-email" className="sr-only">ایمیل شما</label>
              <input
                id="newsletter-email"
                name="email"
                type="email"
                placeholder="ایمیل شما"
                className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[var(--gold)]"
                dir="ltr"
                autoComplete="email"
              />
              <button type="submit" className="btn btn-gold px-6 py-3 text-sm font-semibold">عضویت</button>
            </form>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}