import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from './store';
import type { Article, ArticleSummary, Category, Page } from '@/lib/types';
import type { AuthUser } from './authSlice';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    credentials: 'include',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('Authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Category', 'Article', 'AdminArticle', 'Page', 'AdminPage'],
  endpoints: (builder) => ({
    // ---- auth ----
    login: builder.mutation<{ token: string; user: AuthUser }, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    logout: builder.mutation<{ message: string }, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    me: builder.query<{ user: AuthUser }, void>({
      query: () => '/auth/me',
    }),

    // ---- public categories ----
    getCategories: builder.query<Category[], void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),

    // ---- public articles ----
    getArticles: builder.query<ArticleSummary[], { category?: string; q?: string } | void>({
      query: (params) => ({ url: '/articles', params: params ?? undefined }),
      providesTags: ['Article'],
    }),
    getArticleBySlug: builder.query<Article, string>({
      query: (slug) => `/articles/${slug}`,
    }),

    // ---- public pages ----
    getPage: builder.query<Page, string>({
      query: (slug) => `/pages/${slug}`,
      providesTags: (result, error, slug) => [{ type: 'Page', id: slug }],
    }),

    // ---- admin: categories ----
    createCategory: builder.mutation<Category, Partial<Category>>({
      query: (body) => ({ url: '/categories', method: 'POST', body }),
      invalidatesTags: ['Category'],
    }),
    updateCategory: builder.mutation<Category, { id: string; body: Partial<Category> }>({
      query: ({ id, body }) => ({ url: `/categories/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Category'],
    }),
    deleteCategory: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Category'],
    }),

    // ---- admin: articles ----
    getAdminArticles: builder.query<ArticleSummary[], void>({
      query: () => '/admin/articles',
      providesTags: ['AdminArticle'],
    }),
    getAdminArticle: builder.query<Article, string>({
      query: (id) => `/admin/articles/${id}`,
      providesTags: (result, error, id) => [{ type: 'AdminArticle', id }],
    }),
    createArticle: builder.mutation<Article, Partial<Article>>({
      query: (body) => ({ url: '/admin/articles', method: 'POST', body }),
      invalidatesTags: ['AdminArticle', 'Article'],
    }),
    updateArticle: builder.mutation<Article, { id: string; body: Partial<Article> }>({
      query: ({ id, body }) => ({ url: `/admin/articles/${id}`, method: 'PUT', body }),
      invalidatesTags: (result, error, { id }) => [{ type: 'AdminArticle', id }, 'AdminArticle', 'Article'],
    }),
    deleteArticle: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/admin/articles/${id}`, method: 'DELETE' }),
      invalidatesTags: ['AdminArticle', 'Article'],
    }),

    // ---- admin: pages ----
    getAdminPage: builder.query<Page, string>({
      query: (slug) => `/admin/pages/${slug}`,
      providesTags: (result, error, slug) => [{ type: 'AdminPage', id: slug }],
    }),
    upsertPage: builder.mutation<Page, { slug: string; body: Partial<Page> }>({
      query: ({ slug, body }) => ({ url: `/admin/pages/${slug}`, method: 'PUT', body }),
      invalidatesTags: (result, error, { slug }) => [
        { type: 'AdminPage', id: slug },
        { type: 'Page', id: slug },
      ],
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useMeQuery,
  useGetCategoriesQuery,
  useGetArticlesQuery,
  useGetArticleBySlugQuery,
  useGetPageQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetAdminArticlesQuery,
  useGetAdminArticleQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useDeleteArticleMutation,
  useGetAdminPageQuery,
  useUpsertPageMutation,
} = api;
