import { query } from '../../db/pool.js';

const READING_COLUMNS = `
  id,
  reading_date AS date,
  slot,
  value_mgdl AS value,
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

export async function findReadingById(userId, readingId) {
  const { rows } = await query(
    `SELECT ${READING_COLUMNS} FROM readings WHERE id = $1 AND user_id = $2`,
    [readingId, userId],
  );
  return rows[0] ?? null;
}

/** Slots already used on a date, optionally ignoring one reading (the one being edited). */
export async function findUsedSlots(userId, date, excludeReadingId = null) {
  const { rows } = await query(
    `SELECT slot FROM readings
     WHERE user_id = $1 AND reading_date = $2 AND ($3::int IS NULL OR id <> $3)`,
    [userId, date, excludeReadingId],
  );
  return rows.map((row) => row.slot);
}

export async function listReadings(userId, { from, to, limit, offset }) {
  const filters = `user_id = $1
    AND ($2::date IS NULL OR reading_date >= $2)
    AND ($3::date IS NULL OR reading_date <= $3)`;
  const params = [userId, from ?? null, to ?? null];

  const [items, count] = await Promise.all([
    query(
      `SELECT ${READING_COLUMNS} FROM readings
       WHERE ${filters}
       ORDER BY reading_date DESC, slot ASC, id DESC
       LIMIT $4 OFFSET $5`,
      [...params, limit, offset],
    ),
    query(`SELECT COUNT(*)::int AS total FROM readings WHERE ${filters}`, params),
  ]);

  return { items: items.rows, total: count.rows[0].total };
}

export async function insertReading(userId, { date, slot, value }) {
  const { rows } = await query(
    `INSERT INTO readings (user_id, reading_date, slot, value_mgdl)
     VALUES ($1, $2, $3, $4)
     RETURNING ${READING_COLUMNS}`,
    [userId, date, slot, value],
  );
  return rows[0];
}

export async function updateReading(userId, readingId, { date, slot, value }) {
  const { rows } = await query(
    `UPDATE readings
     SET reading_date = $3, slot = $4, value_mgdl = $5, updated_at = now()
     WHERE id = $1 AND user_id = $2
     RETURNING ${READING_COLUMNS}`,
    [readingId, userId, date, slot, value],
  );
  return rows[0] ?? null;
}

export async function deleteReading(userId, readingId) {
  const { rowCount } = await query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [
    readingId,
    userId,
  ]);
  return rowCount > 0;
}
