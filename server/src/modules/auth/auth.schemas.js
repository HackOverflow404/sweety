import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@sweety/shared';
import { z } from 'zod';

const email = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
  z.email('Please enter a valid email address.'),
);

export const registerSchema = z.object({
  name: z
    .string('Please enter your name.')
    .trim()
    .min(1, 'Please enter your name.')
    .max(100, 'Name must be 100 characters or fewer.'),
  email,
  password: z
    .string('Please enter a password.')
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
    .refine(
      (value) => Buffer.byteLength(value, 'utf8') <= PASSWORD_MAX_LENGTH,
      `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`,
    ),
  role: z.enum(['patient', 'doctor'], 'Please choose patient or doctor.').default('patient'),
});

export const loginSchema = z.object({
  email,
  password: z.string('Please enter your password.').min(1, 'Please enter your password.'),
});
