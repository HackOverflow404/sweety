import { todayInTimeZone } from '@sweety/shared';
import request from 'supertest';

import { createApp } from '../../src/app.js';
import { addDays } from '../../src/lib/dateRanges.js';

export const app = createApp();
export const api = () => request(app);

// Tests send this zone explicitly so "today" is predictable.
export const TEST_TIME_ZONE = 'Asia/Kolkata';
export const today = () => todayInTimeZone(TEST_TIME_ZONE);
export const daysAgo = (days) => addDays(today(), -days);

let userCount = 0;

/** Registers a user and returns { user, token, auth } where auth() decorates a request. */
export async function createUser(overrides = {}) {
  userCount += 1;
  const body = {
    name: `Test User ${userCount}`,
    email: `user${userCount}@example.com`,
    password: 'password123',
    ...overrides,
  };
  const res = await api().post('/api/auth/register').send(body).expect(201);
  const { token, user } = res.body;

  return {
    user,
    token,
    auth: (req) => req.set('Authorization', `Bearer ${token}`).set('X-Timezone', TEST_TIME_ZONE),
  };
}

export function addReading(owner, reading) {
  return owner.auth(api().post('/api/readings')).send(reading);
}
