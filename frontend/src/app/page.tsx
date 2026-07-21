import Link from 'next/link';
import PublicNavbar from '@/components/PublicNavbar';
import BlockRenderer from '@/components/BlockRenderer';
import { serverFetch } from '@/lib/serverFetch';
import type { Page } from '@/lib/types';

export default async function HomePage() {
  const page = await serverFetch<Page>('/pages/home');
  const hero = page?.sections?.find((s) => s.key === 'hero');
  const intro = page?.sections?.find((s) => s.key === 'intro');

  return (
    <main>
      <PublicNavbar />
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        {hero ? (
          <BlockRenderer doc={hero.content} />
        ) : (
          <h1 className="text-3xl font-bold">Welcome</h1>
        )}
        <Link
          href="/docs"
          className="inline-block mt-6 bg-brand-600 hover:bg-brand-700 text-white font-medium px-6 py-3 rounded-lg"
        >
          Browse the documentation
        </Link>
      </section>
      {intro && (
        <section className="max-w-3xl mx-auto px-4 pb-16">
          <BlockRenderer doc={intro.content} />
        </section>
      )}
    </main>
  );
}
