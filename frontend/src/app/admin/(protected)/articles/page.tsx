'use client';

import Link from 'next/link';
import { useGetAdminArticlesQuery, useDeleteArticleMutation } from '@/store/apiSlice';
import type { Category } from '@/lib/types';

export default function AdminArticlesPage() {
  const { data: articles, isLoading } = useGetAdminArticlesQuery();
  const [deleteArticle] = useDeleteArticleMutation();

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    await deleteArticle(id);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Articles</h1>
        <Link href="/admin/articles/new" className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-md">
          + New article
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-2">Title</th>
              <th className="px-4 py-2">Category</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Updated</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-slate-400">
                  Loading…
                </td>
              </tr>
            )}
            {articles?.map((a) => (
              <tr key={a._id}>
                <td className="px-4 py-2 font-medium">{a.title}</td>
                <td className="px-4 py-2 text-slate-500">{(a.category as Category)?.name ?? '—'}</td>
                <td className="px-4 py-2">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      a.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-2 text-slate-500">{new Date(a.updatedAt).toLocaleDateString()}</td>
                <td className="px-4 py-2 text-right space-x-2 whitespace-nowrap">
                  <Link href={`/admin/articles/${a._id}`} className="text-brand-600 hover:underline">
                    Edit
                  </Link>
                  <button onClick={() => handleDelete(a._id, a.title)} className="text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {articles?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-slate-400">
                  No articles yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
