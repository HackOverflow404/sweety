import { todayInTimeZone } from '@sweety/shared';
import { Queue, Worker } from 'bullmq';

import config from './config.js';
import { pool } from './db/pool.js';
import logger from './lib/logger.js';
import { createQueueConnection } from './lib/redis.js';
import {
  DAILY_REMINDER_JOB,
  DAILY_REMINDER_SCHEDULER,
  REMINDER_QUEUE,
} from './modules/reminders/reminders.queue.js';
import { logMissedReadings } from './modules/reminders/reminders.service.js';

const connection = createQueueConnection();
const queue = new Queue(REMINDER_QUEUE, { connection });

// Upserting by a fixed id means restarts (or several workers) never stack duplicate schedules.
await queue.upsertJobScheduler(
  DAILY_REMINDER_SCHEDULER,
  { pattern: config.reminderCron, tz: config.appTimeZone },
  {
    name: DAILY_REMINDER_JOB,
    opts: { attempts: 3, backoff: { type: 'exponential', delay: 30_000 }, removeOnComplete: 50 },
  },
);

const worker = new Worker(
  REMINDER_QUEUE,
  async (job) => {
    const date = job.data?.date ?? todayInTimeZone(config.appTimeZone);
    const logged = await logMissedReadings(date, config.appTimeZone);
    return { date, remindersLogged: logged.length };
  },
  { connection },
);

worker.on('completed', (job, result) =>
  logger.info({ jobId: job.id, ...result }, 'Reminder job done'),
);
worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, 'Reminder job failed'));

logger.info({ cron: config.reminderCron, tz: config.appTimeZone }, 'Reminder worker started');

async function shutdown(signal) {
  logger.info({ signal }, 'Shutting down worker');
  await worker.close();
  await queue.close();
  await connection.quit();
  await pool.end();
  process.exit(0);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
