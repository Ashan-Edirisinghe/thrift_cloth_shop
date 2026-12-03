// api/src/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const protect = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  registerSchema,
  loginSchema,
  updateProfileSchema
} = require('../validators/auth.schema');

// Public auth endpoints
router.post('/auth/register', validate(registerSchema), authController.register);
router.post('/auth/login', validate(loginSchema), authController.login);

// Protected profile endpoints
router.get('/users/profile', protect, authController.getProfile);
router.put('/users/profile', protect, validate(updateProfileSchema), authController.updateProfile);

module.exports = router;