const asyncHandler = require('express-async-handler');
const Page = require('../models/Page');

// GET /api/pages/:slug (public)
const getPublicPage = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug });
  if (!page) {
    res.status(404);
    throw new Error('Page not found');
  }
  res.json(page);
});

// GET /api/admin/pages (admin)
const listAdminPages = asyncHandler(async (req, res) => {
  const pages = await Page.find().sort({ slug: 1 });
  res.json(pages);
});

// GET /api/admin/pages/:slug (admin)
const getAdminPage = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug });
  if (!page) {
    res.status(404);
    throw new Error('Page not found');
  }
  res.json(page);
});

// PUT /api/admin/pages/:slug (admin) - upsert whole page (title + sections)
const upsertPage = asyncHandler(async (req, res) => {
  const { title, sections } = req.body;
  const page = await Page.findOneAndUpdate(
    { slug: req.params.slug },
    { slug: req.params.slug, title, sections, updatedBy: req.user._id },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.json(page);
});

module.exports = { getPublicPage, listAdminPages, getAdminPage, upsertPage };
