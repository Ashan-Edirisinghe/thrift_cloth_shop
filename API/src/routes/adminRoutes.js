// Owner: Dev 5 - mounted at /api/v1/admin
const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const validate = require('../middleware/validate');
const { uploadPhotos } = require('../middleware/upload');
const products = require('../validators/product.schema');
const orders = require('../validators/order.schema');
const admin = require('../controllers/adminController');

router.use(auth, roleGuard('admin'));

router.get('/stats', admin.getStats);

router.get('/products', validate(products.adminProductQuerySchema), admin.getProducts);
router.post('/products', uploadPhotos, validate(products.createProductSchema), admin.createProduct);
router.put('/products/:id', uploadPhotos, validate(products.updateProductSchema), admin.updateProduct);
router.patch('/products/:id/status', validate(products.productStatusSchema), admin.setProductStatus);
router.delete('/products/:id', validate(products.productIdSchema), admin.deleteProduct);

router.get('/orders', validate(orders.adminOrderQuerySchema), admin.getOrders);
router.patch('/orders/:id/tracking', validate(orders.updateTrackingSchema), admin.updateOrderTracking);

module.exports = router;
