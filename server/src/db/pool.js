import pg from 'pg';

import config from '../config.js';
import logger from '../lib/logger.js';

// By default pg turns DATE columns into JS Date objects at local midnight, which shows up as
// "the day before" once serialised to UTC. Readings are calendar dates, so keep them as strings.
const DATE_OID = 1082;
pg.types.setTypeParser(DATE_OID, (value) => value);

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10,
});

pool.on('error', (err) => {
  logger.error({ err }, 'Unexpected error on idle Postgres client');
});

export function query(text, params) {
  return pool.query(text, params);
}

/** Runs `work(client)` inside a transaction, rolling back if it throws. */
export async function withTransaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export const PG_UNIQUE_VIOLATION = '23505';
