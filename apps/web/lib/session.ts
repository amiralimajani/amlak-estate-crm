/** ثابت‌های نشست — بدون وابستگی به next/headers تا در middleware قابل استفاده باشد. */

export const ACCESS_COOKIE = 'estate_at';
export const REFRESH_COOKIE = 'estate_rt';

export const ACCESS_MAX_AGE = 15 * 60;
export const REFRESH_MAX_AGE = 30 * 24 * 60 * 60;

export const API_URL = process.env.API_URL ?? 'http://127.0.0.1:3002';

export const ROLE_LABEL = {
  SUPER_ADMIN: 'مدیر کل',
  OFFICE_MANAGER: 'مدیر شعبه',
  AGENT: 'مشاور',
  REGISTRAR: 'مسئول ثبت فایل',
  CUSTOMER: 'مشتری',
} as const;

export type RoleKey = keyof typeof ROLE_LABEL;
