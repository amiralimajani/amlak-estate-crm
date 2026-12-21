'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ArticleForm({ article }: { article?: any }) {
  const router = useRouter();
  const [title, setTitle] = useState(article?.title ?? '');
  const [slug, setSlug] = useState(article?.slug ?? '');
  const [summary, setSummary] = useState(article?.summary ?? '');
  const [body, setBody] = useState(article?.body ?? '');
  const [coverImage, setCoverImage] = useState(article?.coverImage ?? '');
  const [category, setCategory] = useState(article?.category ?? '');
  const [tags, setTags] = useState((article?.tags ?? []).join(', '));
  const [isPublished, setIsPublished] = useState(article?.isPublished ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      title,
      slug: slug || undefined,
      summary: summary || undefined,
      body,
      coverImage: coverImage || undefined,
      category: category || undefined,
      tags: tags || undefined,
      isPublished,
    };

    try {
      const url = article ? `/api/blog/admin/articles/${article.id}` : '/api/blog/admin/articles';
      const method = article ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail ?? 'خطا در ذخیره');
      }
      router.push('/admin/blog');
      router.refresh();
    } catch (err: any) {
      setError(err.message ?? 'خطا');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-4 max-w-3xl">
      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
      )}
      <div>
        <label className="block text-sm font-medium mb-1">عنوان</label>
        <input className="input w-full" value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">اسلاگ (اختیاری)</label>
        <input className="input w-full" value={slug} onChange={(e) => setSlug(e.target.value)} dir="ltr" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">خلاصه</label>
        <textarea className="input w-full h-16" value={summary} onChange={(e) => setSummary(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">متن مقاله</label>
        <textarea className="input w-full h-48" value={body} onChange={(e) => setBody(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">تصویر کاور (URL)</label>
        <input className="input w-full" value={coverImage} onChange={(e) => setCoverImage(e.target.value)} dir="ltr" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">دسته</label>
          <input className="input w-full" value={category} onChange={(e) => setCategory(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">تگ‌ها (با کاما)</label>
          <input className="input w-full" value={tags} onChange={(e) => setTags(e.target.value)} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" id="published" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
        <label htmlFor="published" className="text-sm">انتشار</label>
      </div>
      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'در حال ذخیره...' : 'ذخیره'}
      </button>
    </form>
  );
}