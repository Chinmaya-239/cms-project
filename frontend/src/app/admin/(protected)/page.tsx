'use client';

import Link from 'next/link';
import { useGetAdminArticlesQuery, useGetCategoriesQuery } from '@/store/apiSlice';

export default function AdminDashboardPage() {
  const { data: articles } = useGetAdminArticlesQuery();
  const { data: categories } = useGetCategoriesQuery();

  const published = articles?.filter((a) => a.status === 'published').length ?? 0;
  const drafts = articles?.filter((a) => a.status === 'draft').length ?? 0;

  const cards = [
    { label: 'Published articles', value: published },
    { label: 'Drafts', value: drafts },
    { label: 'Categories', value: categories?.length ?? 0 },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-3xl font-bold text-brand-700">{c.value}</p>
            <p className="text-sm text-slate-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Recently updated articles</h2>
          <Link href="/admin/articles/new" className="text-sm bg-brand-600 hover:bg-brand-700 text-white px-3 py-1.5 rounded-md">
            + New article
          </Link>
        </div>
        <ul className="divide-y divide-slate-100">
          {articles?.slice(0, 6).map((a) => (
            <li key={a._id} className="py-2 flex items-center justify-between">
              <Link href={`/admin/articles/${a._id}`} className="text-brand-700 hover:underline text-sm">
                {a.title}
              </Link>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  a.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {a.status}
              </span>
            </li>
          ))}
          {(!articles || articles.length === 0) && <p className="text-sm text-slate-400 py-2">No articles yet.</p>}
        </ul>
      </div>
    </div>
  );
}
