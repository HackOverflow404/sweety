import { todayInTimeZone } from '@sweety/shared';

import { addDays } from '../../lib/dateRanges.js';
import logger from '../../lib/logger.js';
import * as remindersRepository from './reminders.repository.js';

const RECENT_DAYS = 7;

export async function logMissedReadings(date, timeZone) {
  const logged = await remindersRepository.insertMissedReadingReminders(date, timeZone);
  for (const { userId, readingsCount } of logged) {
    logger.info({ userId, date, readingsCount }, 'Reminder: patient has fewer than 4 readings');
  }
  return logged;
}

/** Days from the last week that were flagged and still have fewer than four readings. */
export function listRecentReminders(userId, timeZone) {
  const since = addDays(todayInTimeZone(timeZone), -RECENT_DAYS);
  return remindersRepository.findOpenReminders(userId, since);
}
