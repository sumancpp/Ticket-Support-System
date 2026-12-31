const express = require('express');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth');
const { authRateLimiter } = require('../middleware/rateLimit');
const { validate } = require('../middleware/validate');
const {
  registerSchema,
  loginSchema,
  googleSchema,
} = require('../validators/auth.validator');

const router = express.Router();

router.post('/register', authRateLimiter, validate(registerSchema), authController.register);
router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
router.post('/google', authRateLimiter, validate(googleSchema), authController.google);
router.get('/me', authenticate, authController.me);

module.exports = router;
