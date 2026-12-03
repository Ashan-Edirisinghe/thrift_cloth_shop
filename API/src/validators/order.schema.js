// Dev 5: order tracking schemas. Dev 4 adds the checkout schema here.
const { z } = require('zod');

const ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered'];

exports.adminOrderQuerySchema = z.object({
  query: z.object({
    status: z.enum(ORDER_STATUSES).optional(),
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10)
  })
});

exports.updateTrackingSchema = z.object({
  params: z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id') }),
  body: z.object({
    orderStatus: z.enum(ORDER_STATUSES),
    trackingNumber: z.string().trim()
      .regex(/^([A-Za-z0-9-]{4,40})?$/, 'Use 4-40 letters, numbers or dashes')
  }).refine((body) => body.orderStatus === 'Processing' || body.trackingNumber, {
    path: ['trackingNumber'],
    message: 'Add a tracking number before marking an order Shipped or Delivered'
  })
});
