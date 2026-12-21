import Link from 'next/link';
import { apiGet, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';

export const dynamic = 'force-dynamic';

interface Article {
  id: string;
  title: string;
  slug: string;
  isPublished: boolean;
  category: string | null;
  viewsCount: number;
  createdAt: string | null;
}

export default async function AdminBlogPage() {
  const profile = await requireProfile();
  const articles = await apiGet<Article[]>('/blog/admin/articles').catch(() => []);

  return (
    <Shell profile={profile} nav={adminNav('/admin/blog')} active="/admin/blog">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--brand)]">مدیریت وبلاگ</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">ثبت، ویرایش و حذف مقالات</p>
        </div>
        <Link href="/admin/blog/new" className="btn btn-primary text-xs">+ مقاله جدید</Link>
      </div>

      <div className="card overflow-hidden">
        <table className="data w-full">
          <thead>
            <tr>
              <th>عنوان</th>
              <th>دسته</th>
              <th>وضعیت</th>
              <th>بازدید</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.id}>
                <td className="font-medium">{a.title}</td>
                <td>{a.category ?? '—'}</td>
                <td>
                  <span className={`rounded-md px-2 py-0.5 text-xs ${a.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {a.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
                  </span>
                </td>
                <td>{a.viewsCount}</td>
                <td>
                  <Link href={`/admin/blog/${a.id}`} className="text-[var(--brand)] hover:underline text-xs">
                    ویرایش
                  </Link>
                </td>
              </tr>
            ))}
            {articles.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-8 text-slate-500">
                  مقاله‌ای یافت نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}