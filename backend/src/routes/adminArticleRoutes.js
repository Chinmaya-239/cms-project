const express = require('express');
const {
  listAdminArticles,
  getAdminArticle,
  createArticle,
  updateArticle,
  deleteArticle,
} = require('../controllers/articleController');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(protect, requireRole('admin', 'editor'));

router.get('/', listAdminArticles);
router.get('/:id', getAdminArticle);
router.post('/', createArticle);
router.put('/:id', updateArticle);
router.delete('/:id', requireRole('admin'), deleteArticle);

module.exports = router;
