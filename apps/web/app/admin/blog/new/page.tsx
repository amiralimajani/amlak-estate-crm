import { requireProfile } from '@/lib/api';
import { adminNav } from '@/lib/nav';
import { Shell } from '@/components/Shell';
import ArticleForm from '@/components/ArticleForm';

export const dynamic = 'force-dynamic';

export default async function NewArticlePage() {
  const profile = await requireProfile();

  return (
    <Shell profile={profile} nav={adminNav('/admin/blog')} active="/admin/blog">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-[var(--brand)]">مقاله جدید</h1>
      </div>
      <ArticleForm />
    </Shell>
  );
}