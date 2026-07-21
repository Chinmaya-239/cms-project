import { notFound } from 'next/navigation';
import Link from 'next/link';
import PublicNavbar from '@/components/PublicNavbar';
import BlockRenderer from '@/components/BlockRenderer';
import { serverFetch } from '@/lib/serverFetch';
import type { Article, Category } from '@/lib/types';

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await serverFetch<Article>(`/articles/${params.slug}`);
  if (!article) notFound();

  const category = article.category as Category;

  return (
    <main>
      <PublicNavbar />
      <article className="max-w-3xl mx-auto px-4 py-10">
        <Link href="/docs" className="text-sm text-brand-600 hover:underline">
          ← Back to docs
        </Link>
        {category?.name && (
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 mt-4">{category.name}</p>
        )}
        <h1 className="text-3xl font-bold mt-1">{article.title}</h1>
        <BlockRenderer doc={article.content} />
      </article>
    </main>
  );
}
