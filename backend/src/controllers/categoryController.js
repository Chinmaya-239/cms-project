const asyncHandler = require('express-async-handler');
const slugify = require('slugify');
const Category = require('../models/Category');

// GET /api/categories (public)
const listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 });
  res.json(categories);
});

// GET /api/categories/:idOrSlug
const getCategory = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const category = await Category.findOne({
    $or: [{ _id: idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? idOrSlug : null }, { slug: idOrSlug }],
  });
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.json(category);
});

// POST /api/categories (admin)
const createCategory = asyncHandler(async (req, res) => {
  const { name, description = '', order = 0 } = req.body;
  if (!name) {
    res.status(400);
    throw new Error('name is required');
  }
  const slug = slugify(name, { lower: true, strict: true });
  const exists = await Category.findOne({ slug });
  if (exists) {
    res.status(409);
    throw new Error('A category with a similar name already exists');
  }
  const category = await Category.create({ name, slug, description, order });
  res.status(201).json(category);
});

// PUT /api/categories/:id (admin)
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  const { name, description, order } = req.body;
  if (name) {
    category.name = name;
    category.slug = slugify(name, { lower: true, strict: true });
  }
  if (description !== undefined) category.description = description;
  if (order !== undefined) category.order = order;
  await category.save();
  res.json(category);
});

// DELETE /api/categories/:id (admin)
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  await category.deleteOne();
  res.json({ message: 'Category deleted' });
});

module.exports = { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
