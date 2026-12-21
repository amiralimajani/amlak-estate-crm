import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGet } from '@/lib/api';
import { dealLabel, typeLabel, money } from '@/lib/property';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { IconPhone, IconHeart, IconVideo, IconCalendar } from '@/components/Icons';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const p = await apiGet<{ title: string; region: { name: string } | null }>(`/public/properties/${slug}`);
    return {
      title: `${p.title} | املاک شهر ملک`,
      description: `جزئیات ملک ${p.title}${p.region ? ` در ${p.region.name}` : ''}.`,
    };
  } catch {
    return { title: 'ملک | املاک شهر ملک' };
  }
}

interface PublicDetail {
  id: string;
  code: string;
  slug: string;
  title: string;
  description: string | null;
  status: string;
  dealType: string;
  propertyType: string;
  region: { id: string; name: string } | null;
  neighborhood: { id: string; name: string } | null;
  address: string | null;
  area: number | null;
  landArea: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  floor: number | null;
  totalFloors: number | null;
  buildYear: number | null;
  priceTotal: number | null;
  deposit: number | null;
  rent: number | null;
  pricePerMeter: number | null;
  isNegotiable: boolean;
  hasParking: boolean;
  parkingCount: number | null;
  hasElevator: boolean;
  hasStorage: boolean;
  hasBalcony: boolean;
  amenities: { id: string; title: string; key: string }[];
  ownerName: string | null;
  office: { id: string; name: string } | null;
  coverUrl: string | null;
  media: { id: string; type: string; url: string; caption: string | null; isCover: boolean }[];
  publishedAt: string | null;
  virtualTourEnabled: boolean;
  virtualTourUrl: string | null;
}

export default async function PropertyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let property: PublicDetail;
  try {
    property = await apiGet<PublicDetail>(`/public/properties/${slug}`);
  } catch {
    notFound();
    return null as never;
  }

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Breadcrumb */}
        <nav className="text-xs text-slate-500 mb-4">
          <Link href="/" className="hover:text-[var(--brand)]">خانه</Link>
          <span className="mx-2">/</span>
          <Link href="/properties" className="hover:text-[var(--brand)]">املاک</Link>
          <span className="mx-2">/</span>
          <span className="text-[var(--brand)]">{property.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Main content */}
          <div>
            <h1 className="text-2xl font-bold text-[var(--brand)]">{property.title}</h1>
            <p className="mt-1 text-sm text-slate-500">
              کد: {property.code} · {dealLabel(property.dealType)} · {typeLabel(property.propertyType)}
              {property.region ? ` · ${property.region.name}` : ''}
              {property.neighborhood ? ` · ${property.neighborhood.name}` : ''}
            </p>

            {/* Gallery */}
            <div className="mt-4">
              <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-slate-100 relative">
                {property.media.length > 0 ? (
                  <Image src={property.media[0].url} alt={property.title} fill sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" />
                ) : property.coverUrl ? (
                  <Image src={property.coverUrl} alt={property.title} fill sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-slate-400">بدون تصویر</div>
                )}
              </div>
              {property.media.length > 1 && (
                <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
                  {property.media.map((m) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={m.id} src={m.url} alt="" className="h-20 w-28 shrink-0 rounded-lg object-cover border border-slate-200 hover:border-[var(--gold)] cursor-pointer" />
                  ))}
                </div>
              )}
            </div>

            {/* Virtual Tour */}
            {property.virtualTourEnabled && property.virtualTourUrl && (
              <section className="mt-6 card p-5">
                <h2 className="text-lg font-semibold text-[var(--brand)] mb-3">تور مجازی</h2>
                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100">
                  <iframe
                    src={property.virtualTourUrl}
                    title="تور مجازی"
                    className="h-full w-full border-0"
                    allowFullScreen
                  />
                </div>
                <a
                  href={property.virtualTourUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-sm text-[var(--gold)] hover:underline"
                >
                  باز کردن تور مجازی در تب جدید →
                </a>
              </section>
            )}

            {/* Description */}
            {property.description && (
              <section className="mt-6 card p-5">
                <h2 className="text-lg font-semibold text-[var(--brand)]">توضیحات</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">{property.description}</p>
              </section>
            )}

            {/* Specs */}
            <section className="mt-6 card p-5">
              <h2 className="text-lg font-semibold text-[var(--brand)] mb-3">مشخصات کامل</h2>
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <Row label="متراژ" value={property.area ? `${property.area} متر` : null} />
                <Row label="متراژ زمین" value={property.landArea ? `${property.landArea} متر` : null} />
                <Row label="خواب" value={property.bedrooms ? String(property.bedrooms) : null} />
                <Row label="حمام" value={property.bathrooms ? String(property.bathrooms) : null} />
                <Row label="طبقه" value={property.floor ? `${property.floor} از ${property.totalFloors ?? '—'}` : null} />
                <Row label="سال ساخت" value={property.buildYear ? String(property.buildYear) : null} />
                <Row label="پارکینگ" value={property.hasParking ? `دارد (${property.parkingCount ?? 1})` : 'ندارد'} />
                <Row label="آسانسور" value={property.hasElevator ? 'دارد' : 'ندارد'} />
                <Row label="انباری" value={property.hasStorage ? 'دارد' : 'ندارد'} />
                <Row label="بالکن" value={property.hasBalcony ? 'دارد' : 'ندارد'} />
                <Row label="آدرس" value={property.address} />
                {property.amenities.length > 0 && (
                  <Row label="امکانات" value={property.amenities.map((a) => a.title).join('، ')} />
                )}
              </dl>
            </section>

            {/* Amenities chips */}
            {property.amenities.length > 0 && (
              <section className="mt-6 card p-5">
                <h2 className="text-lg font-semibold text-[var(--brand)] mb-3">امکانات و ویژگی‌ها</h2>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <span key={a.id} className="badge badge-navy">{a.title}</span>
                  ))}
                  {property.hasParking && <span className="badge badge-navy">پارکینگ</span>}
                  {property.hasElevator && <span className="badge badge-navy">آسانسور</span>}
                  {property.hasStorage && <span className="badge badge-navy">انباری</span>}
                  {property.hasBalcony && <span className="badge badge-navy">بالکن</span>}
                </div>
              </section>
            )}

            {/* Map placeholder */}
            <section className="mt-6 card p-5">
              <h2 className="text-lg font-semibold text-[var(--brand)] mb-3">موقعیت روی نقشه</h2>
              <div className="aspect-[16/9] rounded-xl bg-slate-100 grid place-items-center text-slate-400">
                نقشه (به‌زودی)
              </div>
              {property.address && <p className="mt-2 text-sm text-slate-600">{property.address}</p>}
            </section>
          </div>

          {/* Sticky info panel */}
          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            <div className="card p-5">
              <p className="text-sm text-slate-500">قیمت</p>
              <p className="mt-1 text-2xl font-bold text-[var(--gold)]">
                {property.dealType === 'sale' || property.dealType === 'barter'
                  ? `${money(property.priceTotal)} تومان`
                  : property.dealType === 'rent_full'
                  ? `رهن ${money(property.deposit)} تومان`
                  : `رهن ${money(property.deposit)} + اجاره ${money(property.rent)}`}
              </p>
              {property.pricePerMeter && (
                <p className="mt-1 text-xs text-slate-500">متری {money(property.pricePerMeter)} تومان</p>
              )}
              {property.isNegotiable && <p className="mt-1 text-xs text-emerald-600">قابل مذاکره</p>}
            </div>

            <div className="card p-5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">کد فایل</span>
                <span className="font-mono font-bold text-[var(--brand)]">{property.code}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">نوع معامله</span>
                <span className="font-medium">{dealLabel(property.dealType)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">نوع ملک</span>
                <span className="font-medium">{typeLabel(property.propertyType)}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2">
              <a href="tel:09120000000" className="btn btn-primary w-full inline-flex items-center justify-center gap-2"><IconPhone size={16} /> تماس با مشاور</a>
              <a href="https://wa.me/989120000000" className="btn btn-gold w-full">واتساپ</a>
              <button className="btn btn-outline w-full inline-flex items-center justify-center gap-2"><IconCalendar size={16} /> درخواست بازدید حضوری</button>
              <button className="btn btn-ghost w-full inline-flex items-center justify-center gap-2"><IconVideo size={16} /> درخواست بازدید آنلاین</button>
              <a href={`/properties/${property.slug || property.id}/request-purchase`} className="btn btn-primary w-full inline-flex items-center justify-center gap-2">درخواست خرید</a>
              <button className="btn btn-ghost w-full inline-flex items-center justify-center gap-2"><IconHeart size={16} /> افزودن به علاقه‌مندی</button>
            </div>

            {/* Agent card */}
            {property.office && (
              <div className="card p-5">
                <p className="text-xs text-slate-500 mb-2">مشاور مسئول</p>
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-[var(--brand)]/10 text-[var(--brand)] font-bold">
                    {property.office.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--brand)]">{property.office.name}</p>
                    <p className="text-xs text-slate-500">مشاور املاک</p>
                  </div>
                </div>
                <Link href="/agents" className="mt-3 block text-center text-xs text-[var(--gold)] hover:underline">
                  مشاهده پروفایل →
                </Link>
              </div>
            )}

            {property.ownerName && (
              <div className="card p-5">
                <p className="text-xs text-slate-500">ثبت‌کننده</p>
                <p className="mt-1 font-medium">{property.ownerName}</p>
              </div>
            )}

            <Link href="/properties" className="block text-center text-sm text-slate-500 hover:underline">
              ← بازگشت به فهرست
            </Link>
          </aside>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 last:border-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-[var(--brand)]">{value}</dd>
    </div>
  );
}