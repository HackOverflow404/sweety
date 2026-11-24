import { query } from '../../db/pool.js';

const PUBLIC_COLUMNS = 'id, name, email, role, created_at AS "createdAt"';

export async function findUserById(id) {
  const { rows } = await query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

/** Includes the password hash, so only use this for login. */
export async function findUserWithPasswordByEmail(email) {
  const { rows } = await query(
    `SELECT ${PUBLIC_COLUMNS}, password_hash AS "passwordHash" FROM users WHERE email = $1`,
    [email],
  );
  return rows[0] ?? null;
}

export async function findUserByEmailAndRole(email, role) {
  const { rows } = await query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE email = $1 AND role = $2`,
    [email, role],
  );
  return rows[0] ?? null;
}

export async function createUser({ name, email, passwordHash, role }) {
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role],
  );
  return rows[0];
}
