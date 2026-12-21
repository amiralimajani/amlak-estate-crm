import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ACCESS_COOKIE, API_URL, ROLE_LABEL, type RoleKey } from './session';

export { ACCESS_COOKIE, API_URL, REFRESH_COOKIE, ROLE_LABEL } from './session';

export interface Profile {
  id: string;
  mobile: string;
  fullName: string;
  role: RoleKey;
  roleTitle: string;
  office: { id: string; name: string } | null;
  agent: {
    id: string;
    employeeCode: string;
    isAvailable: boolean;
    commissionSharePct: number | null;
  } | null;
  permissions: string[];
}

async function authHeader(): Promise<Record<string, string>> {
  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
  return token ? { authorization: `Bearer ${token}` } : {};
}

/** خواندن داده از API سمت سرور؛ نشست با middleware تازه می‌شود */
export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    headers: await authHeader(),
    cache: 'no-store',
  });

  if (res.status === 401) redirect('/login');
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? `API_ERROR_${res.status}`);
  }
  return (await res.json()) as T;
}

/** کاربر جاری؛ در صورت نبود نشست، به صفحه ورود هدایت می‌شود */
export async function requireProfile(): Promise<Profile> {
  try {
    return await apiGet<Profile>('/auth/me');
  } catch {
    redirect('/login');
  }
}

export function can(profile: Profile, permission: string): boolean {
  return profile.role === 'SUPER_ADMIN' || profile.permissions.includes(permission);
}

export const roleLabel = (role: RoleKey): string => ROLE_LABEL[role];
