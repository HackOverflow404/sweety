/**
 * An error that is safe to show to the user. Anything else that reaches the error
 * handler is treated as a bug and answered with a generic 500.
 */
export default class AppError extends Error {
  constructor(status, message, field = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.field = field;
  }

  static badRequest(message, field) {
    return new AppError(400, message, field);
  }

  static unauthorized(message = 'Please log in to continue.') {
    return new AppError(401, message);
  }

  static forbidden(message = 'You do not have access to this.') {
    return new AppError(403, message);
  }

  static notFound(message = 'Not found.') {
    return new AppError(404, message);
  }

  static conflict(message, field) {
    return new AppError(409, message, field);
  }
}
