import pg from 'pg';

import { runMigrations } from '../src/db/migrate.js';

export default async function setup() {
  const pool = new pg.Pool({
    connectionString:
      process.env.TEST_DATABASE_URL ?? 'postgres://sweety:sweety@localhost:5432/sweety_test',
  });
  try {
    await runMigrations(pool, () => {});
  } finally {
    await pool.end();
  }
}
