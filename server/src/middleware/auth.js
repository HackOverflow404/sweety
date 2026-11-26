import jwt from 'jsonwebtoken';

import config from '../config.js';
import AppError from '../lib/AppError.js';
import { findUserById } from '../modules/users/users.repository.js';

export async function authenticate(req, _res, next) {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw AppError.unauthorized();
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret, { algorithms: ['HS256'] });
  } catch {
    throw AppError.unauthorized('Your session has expired. Please log in again.');
  }

  // Load the user on every request so a deleted account or changed role takes effect immediately.
  const user = await findUserById(Number(payload.sub));
  if (!user) {
    throw AppError.unauthorized('Your session has expired. Please log in again.');
  }

  req.user = user;
  next();
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user?.role)) {
      throw AppError.forbidden();
    }
    next();
  };
}
