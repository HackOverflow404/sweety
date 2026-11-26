import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';

import config from './config.js';
import { query } from './db/pool.js';
import logger from './lib/logger.js';
import { getCacheClient } from './lib/redis.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { resolveTimeZone } from './middleware/timeZone.js';
import authRoutes from './modules/auth/auth.routes.js';
import doctorRoutes from './modules/doctor/doctor.routes.js';
import readingsRoutes from './modules/readings/readings.routes.js';
import remindersRoutes from './modules/reminders/reminders.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';
import sharingRoutes from './modules/sharing/sharing.routes.js';

async function checkHealth() {
  const database = await query('SELECT 1')
    .then(() => 'up')
    .catch(() => 'down');

  const cache = getCacheClient();
  const redis = cache
    ? await cache
        .ping()
        .then(() => 'up')
        .catch(() => 'down')
    : 'disabled';

  return { status: database === 'up' ? 'ok' : 'degraded', database, redis };
}

export function createApp() {
  const app = express();

  // Behind nginx in Docker; needed for correct client IPs in the rate limiter.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json({ limit: '10kb' }));
  if (!config.isTest) {
    app.use(
      pinoHttp({
        logger,
        // Docker's health check hits this every few seconds.
        autoLogging: { ignore: (req) => req.url === '/api/health' },
        serializers: {
          req: (req) => ({ method: req.method, url: req.url }),
          res: (res) => ({ statusCode: res.statusCode }),
        },
      }),
    );
  }
  app.use(resolveTimeZone);

  app.get('/api/health', async (_req, res) => {
    const health = await checkHealth();
    res.status(health.database === 'up' ? 200 : 503).json(health);
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/readings', readingsRoutes);
  app.use('/api/reports', reportsRoutes);
  app.use('/api/reminders', remindersRoutes);
  app.use('/api/sharing', sharingRoutes);
  app.use('/api/doctor', doctorRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
