'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useGetAdminPageQuery, useUpsertPageMutation } from '@/store/apiSlice';
import type { PageSection, RichDoc } from '@/lib/types';

const RichTextEditor = dynamic(() => import('@/components/RichTextEditor'), { ssr: false });

const EMPTY_DOC: RichDoc = { type: 'doc', content: [] };

export default function EditHomePage() {
  const { data: page, isLoading } = useGetAdminPageQuery('home');
  const [upsertPage, { isLoading: saving }] = useUpsertPageMutation();

  const [hero, setHero] = useState<RichDoc>(EMPTY_DOC);
  const [intro, setIntro] = useState<RichDoc>(EMPTY_DOC);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!page) return;
    const heroSection = page.sections.find((s) => s.key === 'hero');
    const introSection = page.sections.find((s) => s.key === 'intro');
    if (heroSection) setHero(heroSection.content);
    if (introSection) setIntro(introSection.content);
  }, [page]);

  const handleSave = async () => {
    setSaved(false);
    const sections: PageSection[] = [
      { key: 'hero', title: 'Hero', content: hero, order: 0 },
      { key: 'intro', title: 'Introduction', content: intro, order: 1 },
    ];
    await upsertPage({ slug: 'home', body: { title: 'Home', sections } }).unwrap();
    setSaved(true);
  };

  if (isLoading) return <p className="text-slate-400">Loading…</p>;

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-1">Home page</h1>
      <p className="text-sm text-slate-500 mb-6">Edit the hero and introduction shown on the public landing page.</p>

      <label className="block text-sm font-medium mb-1">Hero section</label>
      <div className="mb-6">
        <RichTextEditor content={hero} onChange={setHero} />
      </div>

      <label className="block text-sm font-medium mb-1">Introduction section</label>
      <div className="mb-6">
        <RichTextEditor content={intro} onChange={setIntro} />
      </div>

      {saved && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-md p-2 mb-3">Saved.</p>}

      <button
        onClick={handleSave}
        disabled={saving}
        className="bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium px-5 py-2 rounded-md text-sm"
      >
        {saving ? 'Saving…' : 'Save changes'}
      </button>
    </div>
  );
}
