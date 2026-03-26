const express = require('express');
const router = express.Router();
const { getAllThemes, getThemeBySlug, getMyThemes } = require('../controllers/themeController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', getAllThemes);
router.get('/my', protect, getMyThemes);
router.get('/:slug', getThemeBySlug);

module.exports = router;
