import type { JSONContent } from '@tiptap/core';

// A ProseMirror/Tiptap-style JSON document. We reuse Tiptap's own
// `JSONContent` shape (rather than inventing a parallel type) so this type
// is structurally compatible with both the editor (which produces it) and
// the renderer (which walks it). The renderer/editor tolerate unknown node
// types by design (see Article model comment on the backend) - this lets
// the schema evolve without a shared types package being a hard coupling
// point.
export type RichDoc = JSONContent;

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
}

export interface ArticleSummary {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: Category | string;
  status: 'draft' | 'published';
  tags: string[];
  coverImage: string;
  order: number;
  updatedAt: string;
  publishedAt?: string;
}

export interface Article extends ArticleSummary {
  content: RichDoc;
}

export interface PageSection {
  key: string;
  title: string;
  content: RichDoc;
  order: number;
}

export interface Page {
  _id?: string;
  slug: string;
  title: string;
  sections: PageSection[];
}
