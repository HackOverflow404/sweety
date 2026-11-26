import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { pool } from '../../src/db/pool.js';
import { logMissedReadings } from '../../src/modules/reminders/reminders.service.js';
import { closeDatabase, resetDatabase } from '../helpers/db.js';
import { addReading, api, createUser, daysAgo, TEST_TIME_ZONE } from '../helpers/api.js';

beforeEach(resetDatabase);
afterAll(closeDatabase);

const ALL_SLOTS = ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];

// Users created by the API are "new today", so backdate them to make them eligible.
const backdateAccounts = () =>
  pool.query("UPDATE users SET created_at = now() - interval '30 days'");

describe('daily reminder job', () => {
  it('logs patients with fewer than four readings, once', async () => {
    const date = daysAgo(1);
    const complete = await createUser({ name: 'Complete' });
    const partial = await createUser({ name: 'Partial' });
    const none = await createUser({ name: 'None' });
    await createUser({ name: 'Doctor', role: 'doctor' });
    await backdateAccounts();

    for (const slot of ALL_SLOTS) {
      await addReading(complete, { date, slot, value: 120 }).expect(201);
    }
    await addReading(partial, { date, slot: 'after_lunch', value: 120 }).expect(201);

    const logged = await logMissedReadings(date, TEST_TIME_ZONE);
    expect(logged).toEqual(
      expect.arrayContaining([
        { userId: partial.user.id, readingsCount: 1 },
        { userId: none.user.id, readingsCount: 0 },
      ]),
    );
    expect(logged).toHaveLength(2);

    // A retry must not log the same reminders again.
    expect(await logMissedReadings(date, TEST_TIME_ZONE)).toEqual([]);

    const res = await partial.auth(api().get('/api/reminders')).expect(200);
    expect(res.body.reminders).toEqual([{ date, readingsCount: 1 }]);
  });

  it('skips accounts that did not exist on that day', async () => {
    await createUser();
    expect(await logMissedReadings(daysAgo(5), TEST_TIME_ZONE)).toEqual([]);
  });
});

describe('GET /api/reminders', () => {
  it('drops a reminder once the missing readings are added', async () => {
    const date = daysAgo(2);
    const patient = await createUser();
    await backdateAccounts();
    await logMissedReadings(date, TEST_TIME_ZONE);

    let res = await patient.auth(api().get('/api/reminders')).expect(200);
    expect(res.body.reminders).toEqual([{ date, readingsCount: 0 }]);

    for (const slot of ALL_SLOTS) {
      await addReading(patient, { date, slot, value: 110 }).expect(201);
    }
    res = await patient.auth(api().get('/api/reminders')).expect(200);
    expect(res.body.reminders).toEqual([]);
  });
});
