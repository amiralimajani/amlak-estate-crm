'use client';

import { DEAL_TYPES, PROPERTY_TYPES, type AmenityOption, type PropertyDraft, type RegionOption } from '@/lib/property';

interface Props {
  value: PropertyDraft;
  onChange: (patch: Partial<PropertyDraft>) => void;
  regions: RegionOption[];
  amenities: AmenityOption[];
  disabled?: boolean;
}

const field = 'input';

export function PropertyFields({ value, onChange, regions, amenities, disabled }: Props) {
  const selectedRegion = regions.find((region) => region.id === value.regionId);

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold">مشخصات اصلی</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium">عنوان فایل *</label>
            <input
              className={field}
              value={value.title}
              onChange={(event) => onChange({ title: event.target.value })}
              disabled={disabled}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">نوع معامله *</label>
            <select
              className={field}
              value={value.dealType}
              onChange={(event) => onChange({ dealType: event.target.value })}
              disabled={disabled}
            >
              {DEAL_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">نوع ملک *</label>
            <select
              className={field}
              value={value.propertyType}
              onChange={(event) => onChange({ propertyType: event.target.value })}
              disabled={disabled}
            >
              {PROPERTY_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">منطقه *</label>
            <select
              className={field}
              value={value.regionId}
              onChange={(event) => onChange({ regionId: event.target.value, neighborhoodId: '' })}
              disabled={disabled}
              required
            >
              <option value="">انتخاب منطقه</option>
              {regions
                .filter((region) => region.isActive)
                .map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">محله</label>
            <select
              className={field}
              value={value.neighborhoodId}
              onChange={(event) => onChange({ neighborhoodId: event.target.value })}
              disabled={disabled || !selectedRegion}
            >
              <option value="">—</option>
              {(selectedRegion?.neighborhoods ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium">آدرس</label>
            <input
              className={field}
              value={value.address}
              onChange={(event) => onChange({ address: event.target.value })}
              disabled={disabled}
            />
          </div>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold">مشخصات ملک</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ['area', 'متراژ (متر)'],
              ['bedrooms', 'تعداد خواب'],
              ['bathrooms', 'تعداد سرویس'],
              ['floor', 'طبقه'],
              ['totalFloors', 'تعداد طبقات'],
              ['buildYear', 'سال ساخت'],
              ['priceTotal', 'قیمت کل (تومان)'],
              ['deposit', 'مبلغ رهن (تومان)'],
              ['rent', 'اجاره ماهانه (تومان)'],
            ] as const
          )
            .filter(([key]) => {
              if (key === 'priceTotal') return value.dealType === 'sale' || value.dealType === 'barter';
              if (key === 'deposit') return value.dealType.startsWith('rent');
              if (key === 'rent') return value.dealType === 'rent_mortgage';
              return true;
            })
            .map(([key, label]) => (
              <div key={key}>
                <label className="mb-1 block text-xs font-medium">{label}</label>
                <input
                  className={`${field} text-left`}
                  dir="ltr"
                  inputMode="numeric"
                  value={value[key]}
                  onChange={(event) => onChange({ [key]: event.target.value } as Partial<PropertyDraft>)}
                  disabled={disabled}
                />
              </div>
            ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-4 text-sm">
          {(
            [
              ['hasParking', 'پارکینگ'],
              ['hasElevator', 'آسانسور'],
              ['hasStorage', 'انباری'],
              ['hasBalcony', 'بالکن'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={value[key]}
                onChange={(event) => onChange({ [key]: event.target.checked } as Partial<PropertyDraft>)}
                disabled={disabled}
              />
              {label}
            </label>
          ))}
        </div>

        {amenities.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-xs font-medium">امکانات</p>
            <div className="flex flex-wrap gap-2">
              {amenities.map((amenity) => {
                const active = value.amenityIds.includes(amenity.id);
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      onChange({
                        amenityIds: active
                          ? value.amenityIds.filter((id) => id !== amenity.id)
                          : [...value.amenityIds, amenity.id],
                      })
                    }
                    className={`rounded-lg border px-3 py-1 text-xs transition ${
                      active
                        ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {amenity.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-5">
          <label className="mb-1 block text-xs font-medium">توضیحات</label>
          <textarea
            className={`${field} min-h-24`}
            value={value.description}
            onChange={(event) => onChange({ description: event.target.value })}
            disabled={disabled}
          />
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold">مالک و تأمین‌کننده</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">نام مالک</label>
            <input
              className={field}
              value={value.ownerName}
              onChange={(event) => onChange({ ownerName: event.target.value })}
              disabled={disabled}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">شماره تماس مالک</label>
            <input
              className={`${field} text-left`}
              dir="ltr"
              inputMode="tel"
              value={value.ownerPhone}
              onChange={(event) => onChange({ ownerPhone: event.target.value })}
              disabled={disabled}
            />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          شماره مالک فقط برای ثبت‌کننده، مدیر همان شعبه و مدیر کل نمایش داده می‌شود.
        </p>
      </section>
    </div>
  );
}
