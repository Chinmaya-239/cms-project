const express = require('express');
const {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/', listCategories);
router.get('/:idOrSlug', getCategory);

// Admin
router.post('/', protect, requireRole('admin', 'editor'), createCategory);
router.put('/:id', protect, requireRole('admin', 'editor'), updateCategory);
router.delete('/:id', protect, requireRole('admin'), deleteCategory);

module.exports = router;
