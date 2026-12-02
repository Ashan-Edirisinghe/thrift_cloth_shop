// api/src/validators/auth.schema.js
const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Please provide a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters')
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Valid email is required'),
    password: z.string().min(1, 'Password is required')
  })
});

const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').optional(),
    phone: z.string().trim().min(7, 'Enter a valid phone number').max(20).optional().or(z.literal('')),
    shippingAddress: z
      .object({
        fullName: z.string().trim().min(2, 'Recipient name is required'),
        street: z.string().trim().min(3, 'Street address is required'),
        city: z.string().trim().min(2, 'City is required'),
        postalCode: z.string().trim().min(3, 'Postal code is required')
      })
      .optional()
  })
});

module.exports = { registerSchema, loginSchema, updateProfileSchema };