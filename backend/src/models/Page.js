const mongoose = require('mongoose');

/*
 * Generic "sectioned page" model used for non-docs surfaces of the site
 * (e.g. the landing/home page). Each section has a stable `key` that the
 * frontend template knows how to place (hero, intro, cta, footer, ...),
 * plus a rich `content` document using the same Tiptap JSON schema as
 * Article.content. This lets admins edit copy on any page without a
 * frontend deploy, while the frontend still controls layout/visual design
 * per section key.
 */
const sectionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    title: { type: String, default: '' },
    content: { type: mongoose.Schema.Types.Mixed, default: { type: 'doc', content: [] } },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const pageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: true },
    sections: [sectionSchema],
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Page', pageSchema);
