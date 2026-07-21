import Link from 'next/link';
import PublicNavbar from '@/components/PublicNavbar';
import { serverFetch } from '@/lib/serverFetch';
import type { ArticleSummary, Category } from '@/lib/types';

export default async function DocsIndexPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const [categories, articles] = await Promise.all([
    serverFetch<Category[]>('/categories'),
    serverFetch<ArticleSummary[]>(`/articles${searchParams.category ? `?category=${searchParams.category}` : ''}`),
  ]);

  return (
    <main>
      <PublicNavbar />
      <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8">
        <aside>
          <h2 className="font-semibold text-slate-500 uppercase text-xs tracking-wide mb-3">Categories</h2>
          <ul className="space-y-1">
            <li>
              <Link
                href="/docs"
                className={`block px-2 py-1 rounded ${!searchParams.category ? 'bg-brand-50 text-brand-700 font-medium' : 'hover:bg-slate-100'}`}
              >
                All
              </Link>
            </li>
            {categories?.map((c) => (
              <li key={c._id}>
                <Link
                  href={`/docs?category=${c.slug}`}
                  className={`block px-2 py-1 rounded ${searchParams.category === c.slug ? 'bg-brand-50 text-brand-700 font-medium' : 'hover:bg-slate-100'}`}
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        <section>
          <h1 className="text-2xl font-bold mb-6">Documentation</h1>
          {!articles || articles.length === 0 ? (
            <p className="text-slate-500">No articles published yet.</p>
          ) : (
            <ul className="space-y-4">
              {articles.map((a) => (
                <li key={a._id} className="border border-slate-200 rounded-lg p-4 bg-white">
                  <Link href={`/docs/${a.slug}`} className="text-lg font-semibold text-brand-700 hover:underline">
                    {a.title}
                  </Link>
                  {a.excerpt && <p className="text-slate-600 mt-1">{a.excerpt}</p>}
                  {a.tags?.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {a.tags.map((t) => (
                        <span key={t} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
