'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useGetCategoriesQuery } from '@/store/apiSlice';
import type { Article, RichDoc } from '@/lib/types';

// Tiptap touches `window`/`document` on init, so it must never be part of
// the server render bundle.
const RichTextEditor = dynamic(() => import('@/components/RichTextEditor'), { ssr: false });

interface Props {
  initial?: Partial<Article>;
  onSave: (payload: {
    title: string;
    category: string;
    excerpt: string;
    tags: string[];
    status: 'draft' | 'published';
    coverImage: string;
    content: RichDoc;
  }) => Promise<void>;
  submitLabel: string;
}

export default function ArticleForm({ initial, onSave, submitLabel }: Props) {
  const router = useRouter();
  const { data: categories } = useGetCategoriesQuery();

  const initialCategoryId =
    typeof initial?.category === 'object' && initial?.category !== null
      ? (initial.category as { _id: string })._id
      : (initial?.category as string) || '';

  const [title, setTitle] = useState(initial?.title || '');
  const [category, setCategory] = useState(initialCategoryId);
  const [excerpt, setExcerpt] = useState(initial?.excerpt || '');
  const [tags, setTags] = useState((initial?.tags || []).join(', '));
  const [status, setStatus] = useState<'draft' | 'published'>(initial?.status || 'draft');
  const [coverImage, setCoverImage] = useState(initial?.coverImage || '');
  const [content, setContent] = useState<RichDoc>(initial?.content || { type: 'doc', content: [] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!category) {
      setError('Please choose a category.');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        title,
        category,
        excerpt,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        status,
        coverImage,
        content,
      });
      router.push('/admin/articles');
    } catch (err: unknown) {
      setError((err as { data?: { message?: string } })?.data?.message || 'Failed to save article');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl">
      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-2 mb-4">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
          >
            <option value="">Select a category…</option>
            {categories?.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Excerpt</label>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          maxLength={300}
          rows={2}
          className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Tags (comma separated)</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Cover image URL</label>
          <input
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
            className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      <label className="block text-sm font-medium mb-1">Content</label>
      <RichTextEditor content={content} onChange={setContent} />

      <div className="mt-6 flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium px-5 py-2 rounded-md text-sm"
        >
          {saving ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
