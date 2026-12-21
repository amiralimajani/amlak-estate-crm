import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { dealLabel, typeLabel, money } from '@/lib/property';
import Tilt3D from '@/components/Tilt3D';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { IconHeart } from '@/components/Icons';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'فهرست املاک | املاک شهر ملک',
  description: 'جستجو و فیلتر املاک برای خرید، فروش، رهن و اجاره در تمام مناطق.',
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
  area: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  priceTotal: number | null;
  deposit: number | null;
  rent: number | null;
  coverUrl: string | null;
  mediaCount: number;
  office: { id: string; name: string } | null;
}

export default async function PropertiesPage({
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

  const data = await apiGet<{ items: PublicProperty[]; total: number }>(
    `/public/properties?${params.toString()}`
  ).catch(() => ({ items: [], total: 0 }));

  const regions = await apiGet<{ id: string; name: string }[]>('/public/regions').catch(() => []);

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[var(--brand)]">فهرست املاک</h1>
          <p className="mt-1 text-sm text-slate-500">{data.total} ملک منتشرشده</p>
        </div>

        <form className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6" method="get">
          <select name="dealType" defaultValue={dealType} className="input">
            <option value="">همه معاملات</option>
            <option value="sale">فروش</option>
            <option value="rent_full">رهن کامل</option>
            <option value="rent_mortgage">رهن و اجاره</option>
            <option value="barter">تهاتر</option>
          </select>
          <select name="propertyType" defaultValue={propertyType} className="input">
            <option value="">همه انواع</option>
            <option value="residential">مسکونی</option>
            <option value="commercial">تجاری</option>
            <option value="office">اداری</option>
            <option value="villa">ویلایی</option>
            <option value="land">زمین</option>
          </select>
          <select name="regionId" defaultValue={regionId} className="input">
            <option value="">همه مناطق</option>
            {(regions as { id: string; name: string }[]).map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
          <input name="q" defaultValue={q} placeholder="جستجو..." className="input" />
          <button type="submit" className="btn btn-primary">جستجو</button>
        </form>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((p) => (
            <Tilt3D key={p.id}>
              <Link href={`/properties/${p.slug}`} className="card block overflow-hidden">
                <div className="aspect-[4/3] bg-slate-100 relative">
                  {p.coverUrl ? (
                    <Image src={p.coverUrl} alt={p.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-slate-400">بدون تصویر</div>
                  )}
                  {/* Heart badge - accessible, standalone SVG */}
                  <span className="absolute top-2 right-2 badge badge-navy" aria-label="افزودن به علاقه‌مندی">
                    <IconHeart size={16} />
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold truncate text-[var(--brand)]">
                    {p.title || `${p.region?.name ?? ''}`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {typeLabel(p.propertyType)}
                    {p.region ? ` · ${p.region.name}` : ''}
                    {p.area ? ` · ${p.area} م²` : ''}
                    {p.bedrooms ? ` · ${p.bedrooms} خواب` : ''}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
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
                    <p className="mt-2 text-[10px] text-slate-400 border-t border-slate-100 pt-2">
                      مشاور: {p.office.name}
                    </p>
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

      <SiteFooter />
    </main>
  );
}