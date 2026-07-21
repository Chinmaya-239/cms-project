const asyncHandler = require('express-async-handler');
const slugify = require('slugify');
const Article = require('../models/Article');
const Category = require('../models/Category');

const PUBLIC_FIELDS = '-createdBy -updatedBy';

// GET /api/articles (public) - published only, optional ?category=slug&q=search
const listPublicArticles = asyncHandler(async (req, res) => {
  const { category, q } = req.query;
  const filter = { status: 'published' };

  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (!cat) return res.json([]);
    filter.category = cat._id;
  }
  if (q) {
    filter.$text = { $search: q };
  }

  const articles = await Article.find(filter, PUBLIC_FIELDS)
    .populate('category', 'name slug')
    .sort({ order: 1, publishedAt: -1 })
    .select('-content'); // list view: exclude heavy body content

  res.json(articles);
});

// GET /api/articles/:slug (public) - full content, published only
const getPublicArticle = asyncHandler(async (req, res) => {
  const article = await Article.findOne({ slug: req.params.slug, status: 'published' }, PUBLIC_FIELDS).populate(
    'category',
    'name slug'
  );
  if (!article) {
    res.status(404);
    throw new Error('Article not found');
  }
  res.json(article);
});

// ---------- Admin endpoints (require auth) ----------

// GET /api/admin/articles - all statuses
const listAdminArticles = asyncHandler(async (req, res) => {
  const articles = await Article.find()
    .populate('category', 'name slug')
    .sort({ updatedAt: -1 })
    .select('-content');
  res.json(articles);
});

// GET /api/admin/articles/:id
const getAdminArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id).populate('category', 'name slug');
  if (!article) {
    res.status(404);
    throw new Error('Article not found');
  }
  res.json(article);
});

// POST /api/admin/articles
const createArticle = asyncHandler(async (req, res) => {
  const { title, category, excerpt = '', content, status = 'draft', tags = [], coverImage = '', order = 0 } = req.body;

  if (!title || !category) {
    res.status(400);
    throw new Error('title and category are required');
  }

  const categoryDoc = await Category.findById(category);
  if (!categoryDoc) {
    res.status(400);
    throw new Error('Invalid category');
  }

  let slug = slugify(title, { lower: true, strict: true });
  const existing = await Article.findOne({ slug });
  if (existing) slug = `${slug}-${Date.now().toString(36)}`;

  const article = await Article.create({
    title,
    slug,
    excerpt,
    category,
    content: content || { type: 'doc', content: [] },
    status,
    tags,
    coverImage,
    order,
    createdBy: req.user._id,
    updatedBy: req.user._id,
    publishedAt: status === 'published' ? new Date() : undefined,
  });

  res.status(201).json(article);
});

// PUT /api/admin/articles/:id
const updateArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) {
    res.status(404);
    throw new Error('Article not found');
  }

  const { title, category, excerpt, content, status, tags, coverImage, order } = req.body;

  if (title && title !== article.title) {
    article.title = title;
    article.slug = slugify(title, { lower: true, strict: true });
  }
  if (category) article.category = category;
  if (excerpt !== undefined) article.excerpt = excerpt;
  if (content !== undefined) article.content = content;
  if (tags !== undefined) article.tags = tags;
  if (coverImage !== undefined) article.coverImage = coverImage;
  if (order !== undefined) article.order = order;

  if (status && status !== article.status) {
    article.status = status;
    if (status === 'published' && !article.publishedAt) {
      article.publishedAt = new Date();
    }
  }

  article.updatedBy = req.user._id;
  await article.save();
  res.json(article);
});

// DELETE /api/admin/articles/:id
const deleteArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) {
    res.status(404);
    throw new Error('Article not found');
  }
  await article.deleteOne();
  res.json({ message: 'Article deleted' });
});

module.exports = {
  listPublicArticles,
  getPublicArticle,
  listAdminArticles,
  getAdminArticle,
  createArticle,
  updateArticle,
  deleteArticle,
};
