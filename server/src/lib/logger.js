import pino from 'pino';

import config from '../config.js';

const logger = pino({
  level: config.isTest ? 'silent' : (process.env.LOG_LEVEL ?? 'info'),
  redact: ['req.headers.authorization', 'password', 'passwordHash'],
});

export default logger;
