// Runs the reminder job immediately without Redis, e.g. `npm run reminders:run -- --date=2026-11-20`.
import { isValidIsoDate, todayInTimeZone } from '@sweety/shared';

import config from '../../config.js';
import { pool } from '../../db/pool.js';
import { logMissedReadings } from './reminders.service.js';

const dateArg = process.argv.find((arg) => arg.startsWith('--date='))?.split('=')[1];
const date = dateArg ?? todayInTimeZone(config.appTimeZone);

if (!isValidIsoDate(date)) {
  console.error('Usage: npm run reminders:run -- --date=YYYY-MM-DD');
  process.exit(1);
}

try {
  const logged = await logMissedReadings(date, config.appTimeZone);
  console.log(`Logged ${logged.length} reminder(s) for ${date}.`);
} finally {
  await pool.end();
}
