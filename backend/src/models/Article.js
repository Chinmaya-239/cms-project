const mongoose = require('mongoose');

/*
 * `content` stores a ProseMirror/Tiptap JSON document. This is the single
 * representation for all "rich content" requirements in the assignment:
 * multi-paragraph text, headings, ordered/unordered + nested lists, tables,
 * math equations (custom `mathBlock`/`mathInline` nodes rendered with KaTeX),
 * code blocks, images and blockquotes. Storing structured JSON (rather than
 * raw HTML/Markdown) lets us:
 *   - validate/sanitize content server-side without a fragile HTML parser
 *   - render safely on the public site without dangerouslySetInnerHTML
 *   - evolve the schema (add new block types) without a data migration,
 *     since unknown node types are simply ignored by the renderer.
 */
const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, default: '', maxlength: 300 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    coverImage: { type: String, default: '' },
    content: { type: mongoose.Schema.Types.Mixed, default: { type: 'doc', content: [] } },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    order: { type: Number, default: 0 },
    tags: [{ type: String, trim: true }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

articleSchema.index({ title: 'text', excerpt: 'text', tags: 'text' });

module.exports = mongoose.model('Article', articleSchema);
