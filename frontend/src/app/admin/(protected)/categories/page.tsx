'use client';

import { useState } from 'react';
import {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from '@/store/apiSlice';
import type { Category } from '@/lib/types';

export default function AdminCategoriesPage() {
  const { data: categories, isLoading } = useGetCategoriesQuery();
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editing, setEditing] = useState<Category | null>(null);
  const [formError, setFormError] = useState('');

  const resetForm = () => {
    setName('');
    setDescription('');
    setEditing(null);
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editing) {
        await updateCategory({ id: editing._id, body: { name, description } }).unwrap();
      } else {
        await createCategory({ name, description }).unwrap();
      }
      resetForm();
    } catch (err: unknown) {
      setFormError((err as { data?: { message?: string } })?.data?.message || 'Something went wrong');
    }
  };

  const startEdit = (c: Category) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this category? Articles in it will keep the reference but the category page will 404.')) return;
    await deleteCategory(id);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Categories</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Slug</th>
                <th className="px-4 py-2">Description</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && (
                <tr>
                  <td colSpan={4} className="px-4 py-4 text-slate-400">
                    Loading…
                  </td>
                </tr>
              )}
              {categories?.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-2 font-medium">{c.name}</td>
                  <td className="px-4 py-2 text-slate-500">{c.slug}</td>
                  <td className="px-4 py-2 text-slate-500">{c.description}</td>
                  <td className="px-4 py-2 text-right space-x-2 whitespace-nowrap">
                    <button onClick={() => startEdit(c)} className="text-brand-600 hover:underline">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(c._id)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {categories?.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-4 text-slate-400">
                    No categories yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 h-fit">
          <h2 className="font-semibold mb-4">{editing ? 'Edit category' : 'New category'}</h2>
          {formError && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-2 mb-3">{formError}</p>}
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-slate-300 rounded-md px-3 py-2 mb-3 text-sm"
          />
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-300 rounded-md px-3 py-2 mb-4 text-sm"
            rows={3}
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={creating}
              className="flex-1 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium py-2 rounded-md"
            >
              {editing ? 'Save changes' : 'Create'}
            </button>
            {editing && (
              <button type="button" onClick={resetForm} className="px-3 text-sm text-slate-500 hover:text-slate-700">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
