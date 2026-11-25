import { defineConfig } from 'vitest/config';

const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ?? 'postgres://sweety:sweety@localhost:5432/sweety_test';

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: ['./tests/globalSetup.js'],
    // Integration tests share one database and truncate it between tests, so run files one at a time.
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: testDatabaseUrl,
      JWT_SECRET: 'test-secret-that-is-long-enough-for-anything',
      BCRYPT_ROUNDS: '4',
      CACHE_ENABLED: 'false',
      APP_TIMEZONE: 'Asia/Kolkata',
    },
  },
});
