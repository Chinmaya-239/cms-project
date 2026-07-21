const express = require('express');
const { listAdminPages, getAdminPage, upsertPage } = require('../controllers/pageController');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(protect, requireRole('admin', 'editor'));

router.get('/', listAdminPages);
router.get('/:slug', getAdminPage);
router.put('/:slug', upsertPage);

module.exports = router;
