import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ماشین حساب وام | املاک شهر ملک',
  description: 'محاسبه قسط ماهانه وام مسکن بر اساس قیمت ملک، پیش‌پرداخت و نرخ سود.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}