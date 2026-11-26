import config from '../../config.js';
import logger from '../../lib/logger.js';
import { getCacheClient } from '../../lib/redis.js';

/**
 * Cache-aside for report results.
 *
 * Every patient has a version counter. Keys include it, so changing a reading only needs one
 * INCR: older entries simply stop being read and expire on their own (no SCAN/DEL races).
 * The version is read *before* computing and bumped *after* the write commits, so a slow reader
 * can at worst store stale data under a version nobody asks for any more.
 *
 * Every Redis call is best-effort. If Redis is down we just compute the report.
 */
export function createReportCache({ redis, ttlSeconds, logger }) {
  const versionKey = (patientId) => `reports:${patientId}:version`;
  const reportKey = (patientId, version, date) => `reports:${patientId}:v${version}:${date}`;

  async function getOrCompute(patientId, date, compute) {
    if (!redis) return compute();

    let version;
    try {
      version = (await redis.get(versionKey(patientId))) ?? '0';
      const cached = await redis.get(reportKey(patientId, version, date));
      if (cached) return JSON.parse(cached);
    } catch (err) {
      logger?.warn({ err: err.message }, 'Report cache read failed');
      return compute();
    }

    const report = await compute();
    try {
      await redis.set(
        reportKey(patientId, version, date),
        JSON.stringify(report),
        'EX',
        ttlSeconds,
      );
    } catch (err) {
      logger?.warn({ err: err.message }, 'Report cache write failed');
    }
    return report;
  }

  async function invalidate(patientId) {
    if (!redis) return;
    try {
      await redis.incr(versionKey(patientId));
    } catch (err) {
      // Entries also expire after ttlSeconds, which bounds how stale a report can get.
      logger?.warn({ err: err.message, patientId }, 'Report cache invalidation failed');
    }
  }

  return { getOrCompute, invalidate };
}

const reportCache = createReportCache({
  redis: getCacheClient(),
  ttlSeconds: config.cache.ttlSeconds,
  logger,
});

export default reportCache;
