const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { 
  getMyBio, 
  createOrUpdateBio, 
  getPublicBio, 
  addBioLink, 
  updateBioLink, 
  deleteBioLink,
  reorderBioLinks,
  logBioLinkClick
} = require('../controllers/bioController');
const { protect } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');

// Public Bio Route
router.get('/:username/public', getPublicBio);
router.post('/links/:id/click', logBioLinkClick); // API to track clicks on public bio list

const { uploadAvatar: uploadAvatarMiddleware } = require('../middlewares/uploadMiddleware');

// Protected Routes
router.use(protect);

router.get('/me', getMyBio);

router.post('/avatar', uploadAvatarMiddleware.single('avatar'), require('../controllers/bioController').uploadAvatar);

router.post('/', [
  body('username').optional().matches(/^[a-z0-9_.-]+$/).withMessage('Username formatting is invalid'),
  body('title').optional().notEmpty().withMessage('Title cannot be empty')
], validate, createOrUpdateBio);

router.post('/links', [
  body('title').notEmpty().withMessage('Title is required'),
  body('url').isURL().withMessage('Must be a valid URL')
], validate, addBioLink);

router.put('/links/reorder', [
  body('linkOrders').isArray().withMessage('linkOrders must be an array')
], validate, reorderBioLinks);

router.put('/links/:id', updateBioLink);
router.delete('/links/:id', deleteBioLink);

module.exports = router;
