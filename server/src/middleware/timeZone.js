import { isValidTimeZone } from '@sweety/shared';

import config from '../config.js';

/**
 * The browser sends its IANA time zone so "today" means the user's today, not the server's.
 * An invalid or missing header falls back to APP_TIMEZONE.
 */
export function resolveTimeZone(req, _res, next) {
  const header = req.get('X-Timezone');
  req.timeZone = isValidTimeZone(header) ? header : config.appTimeZone;
  next();
}
