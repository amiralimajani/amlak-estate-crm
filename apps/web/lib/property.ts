export const DEAL_TYPES = [
  { value: 'sale', label: 'فروش' },
  { value: 'rent_full', label: 'رهن کامل' },
  { value: 'rent_mortgage', label: 'رهن و اجاره' },
  { value: 'barter', label: 'تهاتر' },
] as const;

export const PROPERTY_TYPES = [
  { value: 'residential', label: 'مسکونی' },
  { value: 'commercial', label: 'تجاری' },
  { value: 'office', label: 'اداری' },
  { value: 'villa', label: 'ویلایی' },
  { value: 'land', label: 'زمین' },
] as const;

export const STATUS_LABEL: Record<string, string> = {
  draft: 'پیش‌نویس',
  pending_review: 'در انتظار تأیید',
  approved: 'تأیید شده',
  published: 'منتشرشده',
  reserved: 'رزرو شده',
  sold: 'فروخته‌شده',
  rented: 'اجاره‌رفته',
  inactive: 'غیرفعال',
  expired: 'منقضی',
};

export const STATUS_TONE: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-600',
  pending_review: 'bg-amber-50 text-amber-700',
  approved: 'bg-sky-50 text-sky-700',
  published: 'bg-emerald-50 text-emerald-700',
  reserved: 'bg-sky-50 text-sky-700',
  sold: 'bg-indigo-50 text-indigo-700',
  rented: 'bg-teal-50 text-teal-700',
  inactive: 'bg-slate-100 text-slate-500',
  expired: 'bg-rose-50 text-rose-700',
};

export const dealLabel = (value: string) =>
  DEAL_TYPES.find((item) => item.value === value)?.label ?? value;

export const typeLabel = (value: string) =>
  PROPERTY_TYPES.find((item) => item.value === value)?.label ?? value;

export function money(value?: number | null): string {
  if (value === null || value === undefined) return '—';
  return value.toLocaleString('fa-IR');
}

export interface PropertyDraft {
  title: string;
  dealType: string;
  propertyType: string;
  regionId: string;
  neighborhoodId: string;
  address: string;
  area: string;
  bedrooms: string;
  bathrooms: string;
  floor: string;
  totalFloors: string;
  buildYear: string;
  priceTotal: string;
  deposit: string;
  rent: string;
  description: string;
  ownerName: string;
  ownerPhone: string;
  hasParking: boolean;
  hasElevator: boolean;
  hasStorage: boolean;
  hasBalcony: boolean;
  amenityIds: string[];
}

export const emptyDraft: PropertyDraft = {
  title: '',
  dealType: 'sale',
  propertyType: 'residential',
  regionId: '',
  neighborhoodId: '',
  address: '',
  area: '',
  bedrooms: '',
  bathrooms: '',
  floor: '',
  totalFloors: '',
  buildYear: '',
  priceTotal: '',
  deposit: '',
  rent: '',
  description: '',
  ownerName: '',
  ownerPhone: '',
  hasParking: false,
  hasElevator: false,
  hasStorage: false,
  hasBalcony: false,
  amenityIds: [],
};

export function draftToPayload(draft: PropertyDraft): Record<string, unknown> {
  const number = (value: string) => (value.trim() === '' ? undefined : Number(value));
  return {
    title: draft.title,
    dealType: draft.dealType,
    propertyType: draft.propertyType,
    regionId: draft.regionId,
    neighborhoodId: draft.neighborhoodId || undefined,
    address: draft.address || undefined,
    area: number(draft.area),
    bedrooms: number(draft.bedrooms),
    bathrooms: number(draft.bathrooms),
    floor: number(draft.floor),
    totalFloors: number(draft.totalFloors),
    buildYear: number(draft.buildYear),
    priceTotal: draft.dealType === 'sale' || draft.dealType === 'barter' ? number(draft.priceTotal) : undefined,
    deposit: draft.dealType.startsWith('rent') ? number(draft.deposit) : undefined,
    rent: draft.dealType === 'rent_mortgage' ? number(draft.rent) : undefined,
    description: draft.description || undefined,
    ownerName: draft.ownerName || undefined,
    ownerPhone: draft.ownerPhone || undefined,
    hasParking: draft.hasParking,
    hasElevator: draft.hasElevator,
    hasStorage: draft.hasStorage,
    hasBalcony: draft.hasBalcony,
    amenityIds: draft.amenityIds,
  };
}

export interface RegionOption {
  id: string;
  name: string;
  isActive: boolean;
  neighborhoods: { id: string; name: string }[];
}

export interface AmenityOption {
  id: string;
  title: string;
  group: string;
}

export interface PropertyListItem {
  id: string;
  code: string;
  title: string;
  status: string;
  dealType: string;
  propertyType: string;
  region: { id: string; name: string } | null;
  neighborhood: { id: string; name: string } | null;
  area: number | null;
  bedrooms: number | null;
  priceTotal: number | null;
  deposit: number | null;
  rent: number | null;
  coverUrl: string | null;
  mediaCount: number;
  office: { id: string; name: string } | null;
  createdByName: string | null;
  canEdit: boolean;
  canApprove: boolean;
  canPublish: boolean;
  canUnpublish: boolean;
  canToggleVirtualTour: boolean;
  virtualTourEnabled: boolean;
  virtualTourUrl: string | null;
  assignedAgentId: string | null;
  updatedAt: string | null;
}

export interface MediaItem {
  id: string;
  type: string;
  url: string;
  mime: string;
  sizeBytes: number;
  isCover: boolean;
  caption: string | null;
}

export interface PropertyDetail extends PropertyListItem {
  description: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  landArea: number | null;
  bathrooms: number | null;
  floor: number | null;
  totalFloors: number | null;
  buildYear: number | null;
  pricePerMeter: number | null;
  isNegotiable: boolean;
  hasParking: boolean;
  parkingCount: number | null;
  hasElevator: boolean;
  hasStorage: boolean;
  hasBalcony: boolean;
  supplierType: string;
  ownerVisibleToAll: boolean;
  amenities: { id: string; title: string; key: string }[];
  owner: { id: string; name: string; phone: string; masked: boolean; type: string } | null;
  media: MediaItem[];
  history: { id: string; from: string | null; to: string; reason: string | null; at: string | null; byName: string | null }[];
}
