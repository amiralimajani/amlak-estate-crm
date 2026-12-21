import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'مقایسه املاک | املاک شهر ملک',
  description: 'مقایسه تا ۳ فایل ملکی به صورت جدولی.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}