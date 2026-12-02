// api/src/controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  shippingAddress: user.shippingAddress
});

// POST /api/v1/auth/register (FR-1.1)
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.validated.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');
    }

    // Always force role: 'buyer' on public signup
    const user = await User.create({ name, email, password, role: 'buyer' });
    const token = signToken(user);

    res.status(201).json({
      success: true,
      data: { token, user: sanitizeUser(user) }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/auth/login (FR-1.1)
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.validated.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const token = signToken(user);

    res.status(200).json({
      success: true,
      data: { token, user: sanitizeUser(user) }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/users/profile (FR-1.2)
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');

    res.status(200).json({ success: true, data: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

// PUT /api/v1/users/profile (FR-1.2)
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, shippingAddress } = req.validated.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (shippingAddress !== undefined) updates.shippingAddress = shippingAddress;

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true
    });

    if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');

    res.status(200).json({ success: true, data: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};