import type { NavItem } from '@/components/Shell';

export function adminNav(active: string): NavItem[] {
  const items: NavItem[] = [
    { href: '/admin', label: 'داشبورد', enabled: true },
    { href: '/admin/offices', label: 'دفاتر و شعب', enabled: true },
    { href: '/admin/agents', label: 'مشاوران', enabled: true },
    { href: '/admin/applications', label: 'درخواست مشاوران', enabled: true },
    { href: '/admin/properties', label: 'فایل‌های املاک', enabled: true },
    { href: '/admin/leads', label: 'لیدها', enabled: true },
    { href: '/admin/settings', label: 'تنظیمات', enabled: true },
    { href: '/admin/blog', label: 'وبلاگ', enabled: true },
  ];
  return items.map((item) => ({ ...item, enabled: item.enabled !== false }));
}

export function crmNav(): NavItem[] {
  return [
    { href: '/crm', label: 'داشبورد من', enabled: true },
    { href: '/crm/leads', label: 'لیدها', enabled: true },
    { href: '/crm/visits', label: 'تقویم بازدیدها', enabled: true },
    { href: '/crm/properties', label: 'فایل‌های من', enabled: true },
  ];
}
