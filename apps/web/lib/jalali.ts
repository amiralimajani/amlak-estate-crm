/** تبدیل و قالب‌بندی تاریخ شمسی (بدون وابستگی به API مرورگر). */

import { jalaaliMonthLength, toGregorian, toJalaali } from 'jalaali-js';

export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

export const WEEK_DAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

const pad = (value: number) => String(value).padStart(2, '0');

export function toIsoDate(jy: number, jm: number, jd: number): string {
  const { gy, gm, gd } = toGregorian(jy, jm, jd);
  return `${gy}-${pad(gm)}-${pad(gd)}`;
}

export function isoToJalali(iso: string): { jy: number; jm: number; jd: number } {
  const [gy, gm, gd] = iso.slice(0, 10).split('-').map(Number);
  return toJalaali(gy, gm, gd);
}

export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function todayJalali(): { jy: number; jm: number; jd: number } {
  return isoToJalali(todayIso());
}

export function formatJalali(iso: string | null | undefined): string {
  if (!iso) return '—';
  const { jy, jm, jd } = isoToJalali(iso);
  return `${jy}/${pad(jm)}/${pad(jd)}`;
}

export function daysInMonth(jy: number, jm: number): number {
  return jalaaliMonthLength(jy, jm);
}

/** روزهای هفته: ۰ = شنبه تا ۶ = جمعه */
export function firstWeekdayOffset(jy: number, jm: number): number {
  const { gy, gm, gd } = toGregorian(jy, jm, 1);
  const day = new Date(gy, gm - 1, gd).getDay(); // 0=Sun … 6=Sat
  return (day + 1) % 7;
}

export function isoToTimeInputValue(iso: string | null | undefined): string {
  return iso ? iso.slice(0, 16) : '';
}
