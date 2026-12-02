// Dev 5: admin listing schemas. Dev 2 adds the storefront filter schema here.
const { z } = require('zod');

const idParams = z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id') });

// Multipart forms carry text only, so nested values arrive as JSON strings.
const fromJson = (schema) => z.preprocess((value) => {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}, schema);

const centimetres = z.number('Enter a number').positive('Must be more than 0').max(300, 'Must be 300 cm or less');

const listingFields = {
  title: z.string().trim().min(2, 'Title needs at least 2 characters').max(120),
  brand: z.string().trim().min(1, 'Brand is required').max(60),
  description: z.string().trim().min(10, 'Description needs at least 10 characters').max(2000),
  category: z.enum(['Dresses', 'Tops', 'Outerwear', 'Bottoms', 'Knitwear', 'Accessories']),
  size: z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL']),
  price: z.string('Price is required').trim()
    .regex(/^\d{1,5}(\.\d{1,2})?$/, 'Enter a price such as 45 or 45.50')
    .transform(Number)
    .refine((price) => price >= 0.5, 'Price must be at least 0.50'),
  conditionGrade: z.enum(['Like New', 'Good', 'Fair']),
  conditionNotes: z.string().trim().max(1000).default(''),
  measurements: fromJson(z.object({
    chestCm: centimetres,
    waistCm: centimetres.optional(),
    lengthCm: centimetres,
    sleeveCm: centimetres.optional()
  }))
};

exports.createProductSchema = z.object({ body: z.object(listingFields) });

exports.updateProductSchema = z.object({
  params: idParams,
  // keepPhotos: publicIds of the existing photos to keep, first one is the cover
  body: z.object({ ...listingFields, keepPhotos: fromJson(z.array(z.string())) })
});

exports.productIdSchema = z.object({ params: idParams });

exports.productStatusSchema = z.object({
  params: idParams,
  body: z.object({ status: z.enum(['Active', 'Hidden']) }) // only checkout may set Sold
});

exports.adminProductQuerySchema = z.object({
  query: z.object({
    q: z.string().trim().max(100).optional(),
    status: z.enum(['Active', 'Sold', 'Hidden']).optional(),
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10)
  })
});
