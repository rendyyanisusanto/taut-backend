const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const linksRoutes = require('./links');
const bioRoutes = require('./bio');
const analyticsRoutes = require('./analytics');
const qrRoutes = require('./qr');
const themesRoutes = require('./themes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/links', linksRoutes);
router.use('/bio', bioRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/qr', qrRoutes);
router.use('/themes', themesRoutes);

module.exports = router;
