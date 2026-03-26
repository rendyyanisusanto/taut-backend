const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { 
  createGuestLink, 
  createUserLink, 
  getLinks, 
  updateLink, 
  deleteLink 
} = require('../controllers/linkController');
const { protect } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');

router.post('/guest', [
  body('original_url').isURL().withMessage('Please provide a valid URL')
], validate, createGuestLink);

router.post('/', protect, [
  body('original_url').isURL().withMessage('Please provide a valid URL'),
  body('custom_slug').optional().matches(/^[a-z0-9-]+$/).withMessage('Slug can only contain lowercase letters, numbers, and hyphens')
], validate, createUserLink);

router.get('/', protect, getLinks);

router.put('/:id', protect, updateLink);
router.delete('/:id', protect, deleteLink);

module.exports = router;
