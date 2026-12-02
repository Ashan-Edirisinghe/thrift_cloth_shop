// api/src/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['buyer', 'admin'], default: 'buyer' },
    phone: { type: String, default: '', trim: true },
    shippingAddress: {
      fullName: { type: String, default: '', trim: true },
      street: { type: String, default: '', trim: true },
      city: { type: String, default: '', trim: true },
      postalCode: { type: String, default: '', trim: true }
    }
  },
  { timestamps: true }
);

// Hash password automatically whenever it is created or modified
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Helper method used during login
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);