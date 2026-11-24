import { query } from '../../db/pool.js';

/** count, min, max and average (rounded to 1 decimal in SQL to avoid float surprises). */
export async function summarizeReadings(userId, { from, to }) {
  const { rows } = await query(
    `SELECT
       COUNT(*)::int                          AS count,
       MIN(value_mgdl)                        AS min,
       MAX(value_mgdl)                        AS max,
       ROUND(AVG(value_mgdl), 1)::float8      AS avg
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to],
  );
  return rows[0];
}

export async function findReadingsInRange(userId, { from, to }) {
  const { rows } = await query(
    `SELECT id, reading_date AS date, slot, value_mgdl AS value
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date, slot`,
    [userId, from, to],
  );
  return rows;
}
