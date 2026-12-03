// Owner: Dev 4 (copied from the development plan).
// Dev 5's admin screens need: shippingAddress, totalAmount, paymentStatus, orderStatus, trackingNumber.
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    titleSnapshot: String,
    priceSnapshot: Number,
    photoSnapshot: String
  }],
  shippingAddress: {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true }
  },
  totalAmount: { type: Number, required: true },
  paymentIntentId: { type: String, required: true, unique: true },
  paymentStatus: { type: String, enum: ['Paid', 'Failed', 'Refunded'], default: 'Paid' },
  orderStatus: { type: String, enum: ['Processing', 'Shipped', 'Delivered'], default: 'Processing' },
  trackingNumber: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);
