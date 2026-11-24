import { Redis } from 'ioredis';

import config from '../config.js';
import logger from './logger.js';

let cacheClient = null;

/**
 * Connection used for caching. It fails fast instead of queueing commands while Redis is down,
 * because a cache miss is always better than a slow request.
 */
export function getCacheClient() {
  if (!config.cache.enabled) return null;
  if (cacheClient) return cacheClient;

  cacheClient = new Redis(config.redisUrl, {
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    commandTimeout: 200,
    retryStrategy: (attempt) => Math.min(attempt * 500, 5000),
  });

  let lastWarning = 0;
  cacheClient.on('error', (err) => {
    // Reconnect attempts fire this repeatedly; one warning a minute is plenty.
    if (Date.now() - lastWarning > 60_000) {
      lastWarning = Date.now();
      logger.warn({ err: err.message }, 'Redis cache unavailable, serving reports from Postgres');
    }
  });

  return cacheClient;
}

/** BullMQ needs blocking connections that retry forever, so it gets its own settings. */
export function createQueueConnection() {
  return new Redis(config.redisUrl, { maxRetriesPerRequest: null });
}

export async function closeCacheClient() {
  if (cacheClient) {
    await cacheClient.quit().catch(() => cacheClient.disconnect());
    cacheClient = null;
  }
}
