import Link from 'next/link';
import { apiGet } from '@/lib/api';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

interface Article {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  body: string;
  coverImage: string | null;
  author: string | null;
  category: string | null;
  tags: string[];
  publishedAt: string | null;
  viewsCount: number;
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await apiGet<Article>(`/blog/articles/${slug}`).catch(() => null);

  if (!article) {
    return (
      <main className="min-h-screen bg-[var(--canvas)]">
        <SiteHeader />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-slate-500">مقاله یافت نشد</h1>
          <Link href="/articles" className="mt-4 inline-block text-[var(--gold)]">← بازگشت به وبلاگ</Link>
        </div>
        <SiteFooter />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <article className="mx-auto max-w-3xl px-4 py-8">
        {article.coverImage && (
          <img src={article.coverImage} alt={article.title} className="w-full h-64 object-cover rounded-xl mb-6" />
        )}
        <div className="flex items-center gap-3 mb-4">
          {article.category && (
            <span className="rounded-full bg-[var(--gold)]/10 px-3 py-1 text-xs text-[var(--gold)]">
              {article.category}
            </span>
          )}
          <span className="text-xs text-slate-400">
            {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('fa-IR') : ''}
          </span>
          <span className="text-xs text-slate-400">{article.viewsCount} بازدید</span>
        </div>
        <h1 className="text-3xl font-bold text-[var(--brand)] font-display mb-4">{article.title}</h1>
        {article.summary && (
          <p className="text-lg text-slate-500 mb-6 leading-7">{article.summary}</p>
        )}
        <div className="prose prose-sm max-w-none text-slate-700 leading-8 whitespace-pre-wrap">
          {article.body}
        </div>
        {article.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                #{tag}
              </span>
            ))}
          </div>
        )}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <Link href="/articles" className="text-[var(--gold)] hover:underline">← بازگشت به وبلاگ</Link>
        </div>
      </article>

      <SiteFooter />
    </main>
  );
}