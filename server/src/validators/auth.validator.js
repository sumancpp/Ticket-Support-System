const { z } = require('zod');

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Invalid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password cannot exceed 72 characters')
      .refine((val) => Buffer.byteLength(val, 'utf8') <= 72, {
        message: 'Password cannot exceed 72 bytes',
      }),
  })
  .strict();

const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  })
  .strict();

const googleSchema = z
  .object({
    idToken: z.string().trim().min(1).optional(),
    credential: z.string().trim().min(1).optional(),
  })
  .strict()
  .refine((data) => Boolean(data.idToken || data.credential), {
    message: 'Google credential is required',
  });

module.exports = {
  registerSchema,
  loginSchema,
  googleSchema,
};
