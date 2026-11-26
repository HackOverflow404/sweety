import { rateLimit } from 'express-rate-limit';

import config from '../config.js';

// In-memory store: fine for a single API instance. Use a Redis store when running several.
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  // Only failed attempts count, so a reviewer logging in and out a lot never gets locked out.
  skipSuccessfulRequests: true,
  skip: () => config.isTest,
  message: {
    error: { message: 'Too many attempts. Please wait a few minutes and try again.', field: null },
  },
});
