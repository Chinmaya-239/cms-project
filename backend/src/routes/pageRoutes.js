const express = require('express');
const { getPublicPage } = require('../controllers/pageController');

const router = express.Router();

router.get('/:slug', getPublicPage);

module.exports = router;
