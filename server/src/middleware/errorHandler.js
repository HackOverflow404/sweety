import AppError from '../lib/AppError.js';
import logger from '../lib/logger.js';

export function notFoundHandler(req, _res, next) {
  next(AppError.notFound(`Route ${req.method} ${req.path} not found.`));
}

// eslint-disable-next-line no-unused-vars -- Express needs all four arguments to treat this as an error handler.
export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { message: err.message, field: err.field } });
  }

  // Thrown by express.json() for malformed bodies.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Request body is not valid JSON.', field: null } });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'Request body is too large.', field: null } });
  }

  (req.log ?? logger).error({ err }, 'Unhandled error');
  return res.status(500).json({ error: { message: 'Something went wrong. Please try again.', field: null } });
}
