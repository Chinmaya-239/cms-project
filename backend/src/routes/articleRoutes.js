const express = require('express');
const { listPublicArticles, getPublicArticle } = require('../controllers/articleController');

const router = express.Router();

router.get('/', listPublicArticles);
router.get('/:slug', getPublicArticle);

module.exports = router;
