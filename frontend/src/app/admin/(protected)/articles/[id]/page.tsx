'use client';

import ArticleForm from '@/components/admin/ArticleForm';
import { useGetAdminArticleQuery, useUpdateArticleMutation } from '@/store/apiSlice';

export default function EditArticlePage({ params }: { params: { id: string } }) {
  const { data: article, isLoading } = useGetAdminArticleQuery(params.id);
  const [updateArticle] = useUpdateArticleMutation();

  if (isLoading) return <p className="text-slate-400">Loading…</p>;
  if (!article) return <p className="text-red-600">Article not found.</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Edit article</h1>
      <ArticleForm
        initial={article}
        submitLabel="Save changes"
        onSave={async (payload) => {
          await updateArticle({ id: params.id, body: payload }).unwrap();
        }}
      />
    </div>
  );
}
