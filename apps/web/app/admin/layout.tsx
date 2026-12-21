import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { requireProfile } from '@/lib/api';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await requireProfile();
  if (profile.role === 'AGENT') redirect('/crm');
  if (profile.role === 'CUSTOMER') redirect('/panel');
  return <>{children}</>;
}
