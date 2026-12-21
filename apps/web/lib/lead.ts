/** انواع، برچسب‌ها و تبدیل‌های مشترک لید (CRM املاک). */

export const LEAD_STATUS: { value: string; label: string; tone: string }[] = [
  { value: 'new', label: 'جدید', tone: 'bg-sky-50 text-sky-700' },
  { value: 'contacted', label: 'تماس اول', tone: 'bg-indigo-50 text-indigo-700' },
  { value: 'following', label: 'در حال پیگیری', tone: 'bg-violet-50 text-violet-700' },
  { value: 'file_sent', label: 'فایل ارسال شد', tone: 'bg-cyan-50 text-cyan-700' },
  { value: 'visit', label: 'بازدید', tone: 'bg-amber-50 text-amber-700' },
  { value: 'negotiation', label: 'مذاکره', tone: 'bg-orange-50 text-orange-700' },
  { value: 'contract', label: 'قرارداد', tone: 'bg-emerald-50 text-emerald-700' },
  { value: 'cancel', label: 'کنسل', tone: 'bg-rose-50 text-rose-700' },
  { value: 'archived', label: 'آرشیو', tone: 'bg-slate-100 text-slate-600' },
  // داده‌های تاریخی
  { value: 'reserved', label: 'رزرو (قدیمی)', tone: 'bg-slate-100 text-slate-600' },
  { value: 'won', label: 'تقریباً نهایی (قدیمی)', tone: 'bg-slate-100 text-slate-600' },
  { value: 'lost', label: 'از دست رفته (قدیمی)', tone: 'bg-slate-100 text-slate-600' },
];

/** وضعیت‌هایی که در فرم قابل انتخاب هستند */
export const SELECTABLE_STATUSES = LEAD_STATUS.filter(
  (item) => !['reserved', 'won', 'lost'].includes(item.value),
);

export const CONTACT_TYPES = [
  { value: 'tenant', label: 'مستأجر' },
  { value: 'buyer', label: 'خریدار' },
];

export const REQUEST_TYPES = [
  { value: 'full_rent', label: 'رهن کامل' },
  { value: 'rent', label: 'رهن و اجاره' },
  { value: 'sale', label: 'فروش' },
  { value: 'cash_sale', label: 'خرید نقدی' },
  { value: 'barter', label: 'تهاتر' },
];

export const ASSET_TYPES = [
  { value: 'residential', label: 'مسکونی' },
  { value: 'commercial', label: 'تجاری' },
  { value: 'office', label: 'اداری' },
];

export const LEAD_SOURCES = [
  { value: 'cooperation', label: 'همکاری' },
  { value: 'referral', label: 'معرفی' },
  { value: 'ads', label: 'تبلیغات' },
  { value: 'social', label: 'سوشال مدیا' },
  // مقادیر قدیمی برای نمایش داده‌های ثبت‌شده
  { value: 'website', label: 'وب‌سایت' },
  { value: 'instagram', label: 'اینستاگرام' },
  { value: 'phone', label: 'تماس تلفنی' },
  { value: 'walk_in', label: 'مراجعه حضوری' },
  { value: 'customer_panel', label: 'پنل مشتری' },
];

export const SOCIAL_NETWORKS = [
  { value: 'eitaa', label: 'ایتا' },
  { value: 'instagram', label: 'اینستاگرام' },
  { value: 'site', label: 'سایت' },
  { value: 'other', label: 'سایر' },
];

export const FILE_SUPPLIERS = [
  { value: 'owner', label: 'مالک' },
  { value: 'agency', label: 'املاک' },
];

export const ENTRY_TYPES = [
  { value: 'specific', label: 'نیاز مشخص' },
  { value: 'general', label: 'نیاز عمومی' },
];

export const LEAD_QUALITIES: { value: string; label: string; tone: string }[] = [
  { value: 'a_plus', label: 'A+', tone: 'bg-emerald-100 text-emerald-800' },
  { value: 'a', label: 'A', tone: 'bg-sky-100 text-sky-800' },
  { value: 'b', label: 'B', tone: 'bg-amber-100 text-amber-800' },
  { value: 'c', label: 'C', tone: 'bg-slate-100 text-slate-700' },
];

export const NEXT_ACTIONS = [
  { value: 'send_file', label: 'ارسال فایل' },
  { value: 'visit_coord', label: 'هماهنگی بازدید' },
  { value: 'visit', label: 'بازدید' },
  { value: 'negotiation', label: 'مذاکره' },
  { value: 'contract', label: 'قرارداد' },
  { value: 'follow_up', label: 'پیگیری مجدد' },
  { value: 'close', label: 'بستن پرونده' },
  { value: 'call', label: 'تماس' },
];

export const LOSS_REASONS = [
  { value: 'price', label: 'قیمت فایل نامناسب' },
  { value: 'location', label: 'لوکیشن نامناسب' },
  { value: 'terms', label: 'عدم ارتباط با شرایط مشتری' },
  { value: 'other_contract', label: 'قرارداد با شخص دیگر' },
  { value: 'no_answer', label: 'عدم پاسخگویی' },
  { value: 'withdrawn', label: 'منصرف شد' },
  { value: 'other', label: 'سایر' },
];

export const ACTIVITY_TYPES = [
  { value: 'call', label: 'تماس' },
  { value: 'note', label: 'یادداشت' },
  { value: 'message', label: 'پیام' },
  { value: 'visit', label: 'بازدید' },
];

const labelOf = (
  list: { value: string; label: string }[],
  value: string | null | undefined,
): string => (value ? (list.find((item) => item.value === value)?.label ?? value) : '—');

export const leadStatusLabel = (status: string): string =>
  LEAD_STATUS.find((item) => item.value === status)?.label ?? status;

export const leadStatusTone = (status: string): string =>
  LEAD_STATUS.find((item) => item.value === status)?.tone ?? 'bg-slate-100 text-slate-600';

export const sourceLabel = (source: string, detail?: string | null): string => {
  const base = labelOf(LEAD_SOURCES, source);
  if (!detail) return base;
  return `${base} · ${labelOf(SOCIAL_NETWORKS, detail) === detail ? detail : labelOf(SOCIAL_NETWORKS, detail)}`;
};

export const qualityLabel = (value: string | null) => (value ? (LEAD_QUALITIES.find((q) => q.value === value)?.label ?? value) : '—');
export const qualityTone = (value: string | null) =>
  LEAD_QUALITIES.find((q) => q.value === value)?.tone ?? 'bg-slate-100 text-slate-600';
export const requestTypeLabel = (value: string | null) => labelOf(REQUEST_TYPES, value);
export const contactTypeLabel = (value: string | null) => labelOf(CONTACT_TYPES, value);
export const assetTypeLabel = (value: string | null) => labelOf(ASSET_TYPES, value);
export const supplierLabel = (value: string | null) => labelOf(FILE_SUPPLIERS, value);
export const entryTypeLabel = (value: string | null) => labelOf(ENTRY_TYPES, value);
export const nextActionLabel = (value: string | null) => labelOf(NEXT_ACTIONS, value);
export const lossReasonLabel = (value: string | null) => labelOf(LOSS_REASONS, value);

export interface LeadAgentRef {
  id: string;
  fullName: string;
  employeeCode: string;
}

export interface LeadMediaRow {
  id: string;
  url: string;
  mime: string;
  sizeBytes: number;
  caption: string | null;
}

export interface LeadListItem {
  id: string;
  code: string;
  fullName: string;
  mobile: string;
  phone: string | null;
  source: string;
  sourceDetail: string | null;
  status: string;
  contactType: string | null;
  requestType: string | null;
  assetType: string | null;
  regionNumber: string | null;
  neighborhoodText: string | null;
  area: number | null;
  bedrooms: number | null;
  budgetDeposit: number | null;
  budgetRent: number | null;
  budgetBuy: number | null;
  supplier: string | null;
  entryType: string | null;
  propertyCode: string | null;
  property: { id: string; code: string; title: string; status: string } | null;
  quality: string | null;
  nextAction: string | null;
  lastResult: string | null;
  lossReason: string | null;
  lossNote: string | null;
  notes: string | null;
  // فیلدهای قدیمی (درخواست پنل مشتری) برای سازگاری نمایش
  dealType?: string | null;
  propertyType?: string | null;
  region?: { id: string; name: string } | null;
  neighborhood?: { id: string; name: string } | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  depositMax?: number | null;
  rentMax?: number | null;
  areaMin?: number | null;
  areaMax?: number | null;
  media: LeadMediaRow[];
  agent: LeadAgentRef | null;
  office: { id: string; name: string } | null;
  customer: { id: string; fullName: string } | null;
  createdByName: string | null;
  lastActivityAt: string | null;
  nextFollowUpAt: string | null;
  visitScheduledAt: string | null;
  createdAt: string;
}

export interface LeadActivityRow {
  id: string;
  type: string;
  typeLabel: string;
  note: string;
  byName: string | null;
  createdAt: string;
}

export interface LeadDetail extends LeadListItem {
  statusLabel: string;
  activities: LeadActivityRow[];
  allowedStatuses: string[];
}

export interface LeadDraft {
  fullName: string;
  mobile: string;
  phone: string;
  contactType: string;
  requestType: string;
  assetType: string;
  regionNumber: string;
  neighborhoodText: string;
  area: string;
  bedrooms: string;
  budgetDeposit: string;
  budgetRent: string;
  budgetBuy: string;
  source: string;
  socialNetwork: string;
  sourceOther: string;
  supplier: string;
  officeId: string;
  agentId: string;
  entryType: string;
  propertyCode: string;
  propertyId: string;
  quality: string;
  status: string;
  nextAction: string;
  nextFollowUpAt: string;
  visitScheduledAt: string;
  lastResult: string;
  lossReason: string;
  lossNote: string;
  notes: string;
}

export const emptyLeadDraft: LeadDraft = {
  fullName: '',
  mobile: '',
  phone: '',
  contactType: 'tenant',
  requestType: 'full_rent',
  assetType: 'residential',
  regionNumber: '',
  neighborhoodText: '',
  area: '',
  bedrooms: '',
  budgetDeposit: '',
  budgetRent: '',
  budgetBuy: '',
  source: 'cooperation',
  socialNetwork: '',
  sourceOther: '',
  supplier: 'owner',
  officeId: '',
  agentId: '',
  entryType: 'specific',
  propertyCode: '',
  propertyId: '',
  quality: 'b',
  status: 'new',
  nextAction: '',
  nextFollowUpAt: '',
  visitScheduledAt: '',
  lastResult: '',
  lossReason: '',
  lossNote: '',
  notes: '',
};

const num = (value: string): number | null => {
  const cleaned = value.replace(/[^\d]/g, '');
  return cleaned ? Number(cleaned) : null;
};

/** بودجه‌های مرتبط با نوع درخواست */
export function showsDeposit(requestType: string): boolean {
  return requestType === 'full_rent' || requestType === 'rent';
}

export function showsRent(requestType: string): boolean {
  return requestType === 'rent';
}

export function showsBuy(requestType: string): boolean {
  return ['sale', 'cash_sale', 'barter'].includes(requestType);
}

export function leadDraftToPayload(draft: LeadDraft) {
  const sourceDetail =
    draft.source === 'social'
      ? draft.socialNetwork === 'other'
        ? draft.sourceOther.trim() || 'other'
        : draft.socialNetwork
      : null;

  return {
    fullName: draft.fullName.trim(),
    mobile: draft.mobile.trim(),
    phone: draft.phone.trim() || null,
    contactType: draft.contactType,
    requestType: draft.requestType,
    assetType: draft.assetType,
    regionNumber: draft.regionNumber.trim() || null,
    neighborhoodText: draft.neighborhoodText.trim() || null,
    area: num(draft.area),
    bedrooms: num(draft.bedrooms),
    budgetDeposit: showsDeposit(draft.requestType) ? num(draft.budgetDeposit) : null,
    budgetRent: showsRent(draft.requestType) ? num(draft.budgetRent) : null,
    budgetBuy: showsBuy(draft.requestType) ? num(draft.budgetBuy) : null,
    source: draft.source,
    sourceDetail,
    supplier: draft.supplier,
    officeId: draft.officeId || null,
    agentId: draft.agentId || null,
    entryType: draft.entryType,
    propertyCode: draft.propertyCode.trim() || null,
    propertyId: draft.propertyId || null,
    quality: draft.quality,
    status: draft.status,
    nextAction: draft.nextAction || null,
    nextFollowUpAt: draft.nextFollowUpAt ? `${draft.nextFollowUpAt}T09:00:00` : null,
    visitScheduledAt: draft.visitScheduledAt ? `${draft.visitScheduledAt}T09:00:00` : null,
    lastResult: draft.lastResult.trim() || null,
    lossReason: draft.lossReason || null,
    lossNote: draft.lossReason === 'other' ? draft.lossNote.trim() || null : null,
    notes: draft.notes.trim() || null,
  };
}

export function leadBudgetText(lead: LeadListItem): string {
  const mill = (value: number) =>
    value >= 1_000_000 ? `${Math.round(value / 1_000_000).toLocaleString('fa-IR')}م` : `${value.toLocaleString('fa-IR')}`;
  const parts: string[] = [];
  if (lead.budgetDeposit) parts.push(`رهن ${mill(lead.budgetDeposit)}`);
  if (lead.budgetRent) parts.push(`اجاره ${mill(lead.budgetRent)}`);
  if (lead.budgetBuy) parts.push(`خرید ${mill(lead.budgetBuy)}`);
  return parts.join(' · ') || '—';
}

export function leadWhereText(lead: LeadListItem): string {
  const region = lead.regionNumber ? `منطقه ${lead.regionNumber}` : null;
  const hood = lead.neighborhoodText || lead.neighborhood?.name || null;
  return [region, hood].filter(Boolean).join(' · ') || '—';
}
