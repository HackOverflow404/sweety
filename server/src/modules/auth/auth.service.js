import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import config from '../../config.js';
import { PG_UNIQUE_VIOLATION } from '../../db/pool.js';
import AppError from '../../lib/AppError.js';
import { createUser, findUserWithPasswordByEmail } from '../users/users.repository.js';

// Compared against when the email doesn't exist, so a failed login takes the same time either way
// and response timing can't be used to discover which emails are registered.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('not-a-real-password', config.bcryptRounds);

function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, config.jwt.secret, {
    algorithm: 'HS256',
    expiresIn: config.jwt.expiresIn,
  });
}

export async function register({ name, email, password, role }) {
  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);

  let user;
  try {
    user = await createUser({ name, email, passwordHash, role });
  } catch (err) {
    if (err.code === PG_UNIQUE_VIOLATION) {
      throw AppError.conflict('An account with this email already exists.', 'email');
    }
    throw err;
  }

  return { user, token: signToken(user) };
}

export async function login({ email, password }) {
  const found = await findUserWithPasswordByEmail(email);
  const passwordMatches = await bcrypt.compare(
    password,
    found?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );

  if (!found || !passwordMatches) {
    throw AppError.unauthorized('Invalid email or password.');
  }

  const { passwordHash: _omit, ...user } = found;
  return { user, token: signToken(user) };
}
