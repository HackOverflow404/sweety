import { MAX_READINGS_PER_DAY } from '@sweety/shared';

import { query } from '../../db/pool.js';

/**
 * Logs a reminder for every patient with fewer than four readings on `date` (zero included).
 * Accounts created after that day are skipped. ON CONFLICT makes reruns harmless.
 * Returns only the rows inserted by this call.
 */
export async function insertMissedReadingReminders(date, timeZone) {
  const { rows } = await query(
    `INSERT INTO reminder_logs (user_id, reminder_date, readings_count)
     SELECT u.id, $1::date, COUNT(r.id)::int
     FROM users u
     LEFT JOIN readings r ON r.user_id = u.id AND r.reading_date = $1::date
     WHERE u.role = 'patient'
       AND (u.created_at AT TIME ZONE $2)::date <= $1::date
     GROUP BY u.id
     HAVING COUNT(r.id) < $3
     ON CONFLICT ON CONSTRAINT reminder_logs_once_per_day DO NOTHING
     RETURNING user_id AS "userId", readings_count AS "readingsCount"`,
    [date, timeZone, MAX_READINGS_PER_DAY],
  );
  return rows;
}

export async function findRecentReminders(userId, sinceDate) {
  const { rows } = await query(
    `SELECT reminder_date AS date, readings_count AS "readingsCount"
     FROM reminder_logs
     WHERE user_id = $1 AND reminder_date >= $2
     ORDER BY reminder_date DESC`,
    [userId, sinceDate],
  );
  return rows;
}
