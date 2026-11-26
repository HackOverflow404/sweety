import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { pool } from '../../src/db/pool.js';
import { closeDatabase, resetDatabase } from '../helpers/db.js';
import { api, createUser } from '../helpers/api.js';

beforeEach(resetDatabase);
afterAll(closeDatabase);

const newUser = { name: 'Asha', email: 'asha@example.com', password: 'password123' };

describe('POST /api/auth/register', () => {
  it('creates a patient and returns a token without the password', async () => {
    const res = await api().post('/api/auth/register').send(newUser).expect(201);

    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({
      name: 'Asha',
      email: 'asha@example.com',
      role: 'patient',
    });
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('stores a bcrypt hash, never the plain password', async () => {
    await api().post('/api/auth/register').send(newUser).expect(201);
    const { rows } = await pool.query('SELECT password_hash FROM users WHERE email = $1', [
      newUser.email,
    ]);

    expect(rows[0].password_hash).not.toBe(newUser.password);
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/);
  });

  it('treats emails as case-insensitive', async () => {
    await api().post('/api/auth/register').send(newUser).expect(201);
    const res = await api()
      .post('/api/auth/register')
      .send({ ...newUser, email: ' ASHA@Example.com ' })
      .expect(409);

    expect(res.body.error).toEqual({
      message: 'An account with this email already exists.',
      field: 'email',
    });
  });

  it.each([
    [{ ...newUser, name: '  ' }, 'name'],
    [{ ...newUser, email: 'not-an-email' }, 'email'],
    [{ ...newUser, password: 'short' }, 'password'],
    [{ ...newUser, password: 'x'.repeat(73) }, 'password'],
    [{ ...newUser, role: 'admin' }, 'role'],
  ])('rejects invalid input %#', async (body, field) => {
    const res = await api().post('/api/auth/register').send(body).expect(400);
    expect(res.body.error.field).toBe(field);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(() => api().post('/api/auth/register').send(newUser).expect(201));

  it('logs in with the right password', async () => {
    const res = await api()
      .post('/api/auth/login')
      .send({ email: 'Asha@example.com', password: newUser.password })
      .expect(200);
    expect(res.body.user.email).toBe('asha@example.com');
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    const wrongPassword = await api()
      .post('/api/auth/login')
      .send({ email: newUser.email, password: 'wrong-password' })
      .expect(401);
    const unknownEmail = await api()
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'wrong-password' })
      .expect(401);

    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.body.error.message).toBe('Invalid email or password.');
  });
});

describe('GET /api/auth/me', () => {
  it('requires a valid token', async () => {
    await api().get('/api/auth/me').expect(401);
    await api().get('/api/auth/me').set('Authorization', 'Bearer not-a-token').expect(401);
  });

  it('returns the logged-in user', async () => {
    const asha = await createUser({ name: 'Asha' });
    const res = await asha.auth(api().get('/api/auth/me')).expect(200);
    expect(res.body.user.name).toBe('Asha');
  });
});
