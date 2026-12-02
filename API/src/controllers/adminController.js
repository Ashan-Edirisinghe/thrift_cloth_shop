// Owner: Dev 5 - FR-4.1, FR-4.2, FR-4.3
// Express 5 sends errors thrown in async handlers to errorHandler by itself.
const Product = require('../models/Product');
const Order = require('../models/Order');
require('../models/User'); // needed by populate('buyer')
const mediaService = require('../services/mediaService');
const { AppError } = require('../middleware/errorHandler');
const { MAX_PHOTOS } = require('../middleware/upload');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Sold items are locked. Putting "not Sold" in the update filter makes the check
// and the change one step, so a checkout cannot slip in between them.
const explainMiss = async (id) => {
  if (await Product.exists({ _id: id })) {
    return new AppError('This item is already sold and can no longer be changed', 409, 'ITEM_ALREADY_SOLD');
  }
  return new AppError('Listing not found', 404, 'PRODUCT_NOT_FOUND');
};

const paginate = async (model, filter, { page, limit }, addToQuery = (query) => query) => {
  const [data, total] = await Promise.all([
    addToQuery(model.find(filter)).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    model.countDocuments(filter)
  ]);
  return { success: true, data, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
};

// GET /admin/stats
exports.getStats = async (req, res) => {
  const [activeListings, soldItems, pendingOrders, [revenue]] = await Promise.all([
    Product.countDocuments({ status: 'Active' }),
    Product.countDocuments({ status: 'Sold' }),
    Order.countDocuments({ orderStatus: 'Processing' }),
    Order.aggregate([
      { $match: { paymentStatus: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ])
  ]);
  res.json({ success: true, data: { activeListings, soldItems, pendingOrders, totalRevenue: revenue?.total || 0 } });
};

// GET /admin/products - every status, unlike the storefront
exports.getProducts = async (req, res) => {
  const { q, status, ...paging } = req.validated.query;
  const filter = {};
  if (status) filter.status = status;
  if (q) {
    const match = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: match }, { brand: match }];
  }
  res.json(await paginate(Product, filter, paging));
};

// FR-4.1: POST /admin/products
exports.createProduct = async (req, res) => {
  if (!req.files?.length) throw new AppError('Add at least one photo', 400, 'PHOTO_REQUIRED');

  const photos = await mediaService.savePhotos(req.files);
  try {
    const product = await Product.create({ ...req.validated.body, photos, createdBy: req.user.id });
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    await mediaService.deletePhotos(photos);
    throw err;
  }
};

// FR-4.1: PUT /admin/products/:id
exports.updateProduct = async (req, res) => {
  const { id } = req.validated.params;
  const { keepPhotos, ...fields } = req.validated.body;

  const current = await Product.findOne({ _id: id, status: { $ne: 'Sold' } }).lean();
  if (!current) throw await explainMiss(id);

  // Only photos that already belong to this item can be kept.
  const kept = [...new Set(keepPhotos)]
    .map((publicId) => current.photos.find((photo) => photo.publicId === publicId))
    .filter(Boolean);
  const total = kept.length + (req.files?.length || 0);
  if (total < 1) throw new AppError('Add at least one photo', 400, 'PHOTO_REQUIRED');
  if (total > MAX_PHOTOS) throw new AppError(`An item can have at most ${MAX_PHOTOS} photos`, 400, 'TOO_MANY_PHOTOS');

  const added = await mediaService.savePhotos(req.files);
  let product;
  try {
    product = await Product.findOneAndUpdate(
      { _id: id, status: { $ne: 'Sold' } },
      { $set: { ...fields, photos: [...kept, ...added] } },
      { returnDocument: 'after', runValidators: true }
    );
    if (!product) throw await explainMiss(id);
  } catch (err) {
    await mediaService.deletePhotos(added);
    throw err;
  }

  await mediaService.deletePhotos(current.photos.filter((photo) => !kept.includes(photo)));
  res.json({ success: true, data: product });
};

// FR-4.3: PATCH /admin/products/:id/status - hide or show
exports.setProductStatus = async (req, res) => {
  const { id } = req.validated.params;
  const product = await Product.findOneAndUpdate(
    { _id: id, status: { $ne: 'Sold' } },
    { $set: { status: req.validated.body.status } },
    { returnDocument: 'after' }
  );
  if (!product) throw await explainMiss(id);
  res.json({ success: true, data: product });
};

// FR-4.3: DELETE /admin/products/:id - sold items stay for order history
exports.deleteProduct = async (req, res) => {
  const { id } = req.validated.params;
  const product = await Product.findOneAndDelete({ _id: id, status: { $ne: 'Sold' } });
  if (!product) throw await explainMiss(id);
  await mediaService.deletePhotos(product.photos);
  res.json({ success: true, data: { id } });
};

// FR-4.2: GET /admin/orders
exports.getOrders = async (req, res) => {
  const { status, ...paging } = req.validated.query;
  const filter = status ? { orderStatus: status } : {};
  res.json(await paginate(Order, filter, paging, (query) => query.populate('buyer', 'fullName email')));
};

// FR-4.2: PATCH /admin/orders/:id/tracking
exports.updateOrderTracking = async (req, res) => {
  const order = await Order.findByIdAndUpdate(
    req.validated.params.id,
    { $set: req.validated.body },
    { returnDocument: 'after', runValidators: true }
  ).populate('buyer', 'fullName email');
  if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  res.json({ success: true, data: order });
};
