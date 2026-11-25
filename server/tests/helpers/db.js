import { pool } from '../../src/db/pool.js';

export async function resetDatabase() {
  await pool.query(
    'TRUNCATE users, readings, doctor_patients, reminder_logs RESTART IDENTITY CASCADE',
  );
}

export async function closeDatabase() {
  await pool.end();
}
