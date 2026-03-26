const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { generateQrCode } = require('../controllers/qrController');
const { protect } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');

// Optional protect middleware (can be used by guests or users)
// For simplicity, we make this route public but check req.user manually if token is passed inside controller
// To do that, we use a custom middleware that doesn't strictly block without token 
const optionalProtect = require('../middlewares/authMiddleware').protect; // Actually protect is strict.
// So let's create a custom optional protect or just allow public
router.post('/generate', [
  body('source_value').notEmpty().withMessage('Source value is required')
], validate, generateQrCode);

module.exports = router;
