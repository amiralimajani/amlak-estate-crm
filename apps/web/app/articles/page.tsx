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
  coverImage: string | null;
  author: string | null;
  category: string | null;
  tags: string[];
  publishedAt: string | null;
  viewsCount: number;
}

export default async function ArticlesPage() {
  const data = await apiGet<{ items: Article[]; total: number }>('/blog/articles').catch(() => ({ items: [], total: 0 }));
  const articles = data.items;

  return (
    <main className="min-h-screen bg-[var(--canvas)]">
      <SiteHeader />

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-[var(--brand)] font-display">وبلاگ املاک</h1>
          <p className="mt-2 text-slate-500">آخرین اخبار، مقالات و راهنمای خرید و فروش ملک</p>
        </div>

        {articles.length === 0 ? (
          <div className="card p-12 text-center text-slate-500">
            هنوز مقاله‌ای منتشر نشده است.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <Link key={article.id} href={`/articles/${article.slug}`} className="card overflow-hidden hover:border-[var(--gold)] transition group">
                {article.coverImage ? (
                  <img src={article.coverImage} alt={article.title} className="h-48 w-full object-cover group-hover:scale-105 transition" />
                ) : (
                  <div className="h-48 w-full bg-gradient-to-br from-[var(--brand)] to-[var(--brand-light)] grid place-items-center text-4xl text-white/30">
                    📰
                  </div>
                )}
                <div className="p-5">
                  {article.category && (
                    <span className="inline-block rounded-full bg-[var(--gold)]/10 px-3 py-1 text-xs text-[var(--gold)] mb-2">
                      {article.category}
                    </span>
                  )}
                  <h3 className="font-bold text-[var(--brand)] group-hover:text-[var(--gold)] transition">
                    {article.title}
                  </h3>
                  {article.summary && (
                    <p className="mt-2 text-sm text-slate-500 line-clamp-2">{article.summary}</p>
                  )}
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span>{article.author ?? 'مدیریت'}</span>
                    <span>{article.viewsCount} بازدید</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <SiteFooter />
    </main>
  );
}