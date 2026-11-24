import { isValidTimeZone } from '@sweety/shared';

const env = process.env;

function required(name) {
  const value = env[name];
  if (!value) {
    throw new Error(`Missing required environment variable ${name}. See .env.example.`);
  }
  return value;
}

function toInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

const nodeEnv = env.NODE_ENV ?? 'development';

const config = {
  env: nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: toInt(env.PORT, 4000),
  databaseUrl: required('DATABASE_URL'),
  jwt: {
    secret: required('JWT_SECRET'),
    expiresIn: env.JWT_EXPIRES_IN ?? '1d',
  },
  bcryptRounds: toInt(env.BCRYPT_ROUNDS, 10),
  appTimeZone: env.APP_TIMEZONE ?? 'Asia/Kolkata',
  clientOrigin: env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  redisUrl: env.REDIS_URL ?? 'redis://localhost:6379',
  cache: {
    enabled: env.CACHE_ENABLED !== 'false',
    ttlSeconds: toInt(env.CACHE_TTL_SECONDS, 3600),
  },
  reminderCron: env.REMINDER_CRON ?? '0 21 * * *',
};

if (config.isProduction && config.jwt.secret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production.');
}

if (!isValidTimeZone(config.appTimeZone)) {
  throw new Error(`APP_TIMEZONE "${config.appTimeZone}" is not a valid IANA time zone.`);
}

export default config;
