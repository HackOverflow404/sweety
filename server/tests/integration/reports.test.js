import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { pool } from '../../src/db/pool.js';
import { addDays, getReportRanges } from '../../src/lib/dateRanges.js';
import { closeDatabase, resetDatabase } from '../helpers/db.js';
import { api, createUser, today } from '../helpers/api.js';

beforeEach(resetDatabase);
afterAll(closeDatabase);

// Insert directly so tests can use any past date without the API's checks getting in the way.
async function insertReadings(userId, rows) {
  for (const [date, slot, value] of rows) {
    await pool.query(
      'INSERT INTO readings (user_id, reading_date, slot, value_mgdl) VALUES ($1, $2, $3, $4)',
      [userId, date, slot, value],
    );
  }
}

describe('GET /api/reports', () => {
  it('summarises the day, month to date and previous month', async () => {
    const patient = await createUser();
    await insertReadings(patient.user.id, [
      ['2026-09-01', 'morning_fasting', 90],
      ['2026-09-30', 'after_dinner', 250],
      ['2026-10-01', 'morning_fasting', 100],
      ['2026-10-15', 'morning_fasting', 101],
      ['2026-10-15', 'after_lunch', 101],
      ['2026-10-16', 'after_lunch', 400], // after the selected date: excluded everywhere
      ['2026-08-31', 'after_lunch', 45], // two months back: excluded
    ]);

    const res = await patient.auth(api().get('/api/reports?date=2026-10-15')).expect(200);

    expect(res.body.daily).toMatchObject({
      from: '2026-10-15',
      to: '2026-10-15',
      count: 2,
      min: 101,
      max: 101,
      avg: 101,
    });
    expect(res.body.daily.readings.map((r) => r.slot)).toEqual(['morning_fasting', 'after_lunch']);
    // (100 + 101 + 101) / 3 = 100.666... -> 100.7
    expect(res.body.monthToDate).toMatchObject({
      from: '2026-10-01',
      to: '2026-10-15',
      count: 3,
      min: 100,
      max: 101,
      avg: 100.7,
    });
    expect(res.body.previousMonth).toMatchObject({
      from: '2026-09-01',
      to: '2026-09-30',
      count: 2,
      min: 90,
      max: 250,
      avg: 170,
    });
    expect(res.body.series).toHaveLength(3);
  });

  it('returns numbers, not strings', async () => {
    const patient = await createUser();
    await insertReadings(patient.user.id, [['2026-10-15', 'after_lunch', 120]]);

    const { body } = await patient.auth(api().get('/api/reports?date=2026-10-15'));
    for (const key of ['count', 'min', 'max', 'avg']) {
      expect(typeof body.daily[key]).toBe('number');
    }
  });

  it('returns an empty summary when there are no readings', async () => {
    const patient = await createUser();
    const res = await patient.auth(api().get('/api/reports?date=2026-10-15')).expect(200);

    expect(res.body.daily).toEqual({
      ...getReportRanges('2026-10-15').daily,
      count: 0,
      min: null,
      max: null,
      avg: null,
      readings: [],
    });
  });

  it('defaults to today and rejects future or invalid dates', async () => {
    const patient = await createUser();

    const res = await patient.auth(api().get('/api/reports')).expect(200);
    expect(res.body.date).toBe(today());

    await patient.auth(api().get(`/api/reports?date=${addDays(today(), 1)}`)).expect(400);
    await patient.auth(api().get('/api/reports?date=15-10-2026')).expect(400);
  });

  it("only includes the user's own readings", async () => {
    const asha = await createUser();
    const ravi = await createUser();
    await insertReadings(ravi.user.id, [['2026-10-15', 'after_lunch', 300]]);

    const res = await asha.auth(api().get('/api/reports?date=2026-10-15')).expect(200);
    expect(res.body.daily.count).toBe(0);
  });
});
