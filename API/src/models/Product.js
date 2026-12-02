// Owner: Dev 2 (copied from the development plan)
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  brand: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['Dresses', 'Tops', 'Outerwear', 'Bottoms', 'Knitwear', 'Accessories'], required: true },
  size: { type: String, enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], required: true },
  price: { type: Number, required: true, min: 0.5 },
  conditionGrade: { type: String, enum: ['Like New', 'Good', 'Fair'], required: true },
  conditionNotes: { type: String, default: '' },
  measurements: {
    chestCm: { type: Number, required: true },
    waistCm: { type: Number },
    lengthCm: { type: Number, required: true },
    sleeveCm: { type: Number }
  },
  photos: {
    type: [{ url: String, publicId: String }],
    validate: [arr => arr.length >= 1, 'At least one photo is required']
  },
  status: { type: String, enum: ['Active', 'Sold', 'Hidden'], default: 'Active', index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

// Indexes for storefront search and filtering (FR-2.1, FR-2.3)
productSchema.index({ title: 'text', brand: 'text', description: 'text' });
productSchema.index({ status: 1, category: 1, size: 1, conditionGrade: 1, price: 1 });

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
