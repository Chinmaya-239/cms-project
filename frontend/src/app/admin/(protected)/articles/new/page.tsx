'use client';

import ArticleForm from '@/components/admin/ArticleForm';
import { useCreateArticleMutation } from '@/store/apiSlice';

export default function NewArticlePage() {
  const [createArticle] = useCreateArticleMutation();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">New article</h1>
      <ArticleForm
        submitLabel="Create article"
        onSave={async (payload) => {
          await createArticle(payload).unwrap();
        }}
      />
    </div>
  );
}
