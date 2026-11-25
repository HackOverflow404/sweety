import { createApp } from './app.js';
import config from './config.js';
import { pool } from './db/pool.js';
import logger from './lib/logger.js';
import { closeCacheClient } from './lib/redis.js';

const app = createApp();

const server = app.listen(config.port, () => {
  logger.info(`Sweety API listening on http://localhost:${config.port}`);
});

function shutdown(signal) {
  logger.info({ signal }, 'Shutting down API');
  server.close(async () => {
    await Promise.allSettled([pool.end(), closeCacheClient()]);
    process.exit(0);
  });
  // Don't hang forever on keep-alive connections.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
