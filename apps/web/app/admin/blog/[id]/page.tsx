import { apiGet, requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import ArticleForm from '@/components/ArticleForm';

export const dynamic = 'force-dynamic';

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile();
  const articles = await apiGet<any[]>('/blog/admin/articles').catch(() => []);
  const article = articles.find((a: any) => a.id === id);

  return (
    <Shell profile={profile} nav={adminNav('/admin/blog')} active="/admin/blog">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-[var(--brand)]">ویرایش مقاله</h1>
      </div>
      <ArticleForm article={article} />
    </Shell>
  );
}