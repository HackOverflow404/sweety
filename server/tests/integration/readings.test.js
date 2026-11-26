import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { closeDatabase, resetDatabase } from '../helpers/db.js';
import { addDays } from '../../src/lib/dateRanges.js';
import { addReading, api, createUser, daysAgo, today } from '../helpers/api.js';

beforeEach(resetDatabase);
afterAll(closeDatabase);

const reading = (overrides = {}) => ({
  date: daysAgo(1),
  slot: 'morning_fasting',
  value: 110,
  ...overrides,
});

describe('authorisation', () => {
  it('requires login', async () => {
    await api().get('/api/readings').expect(401);
    await api().post('/api/readings').send(reading()).expect(401);
  });

  it("doesn't let doctors write readings", async () => {
    const doctor = await createUser({ role: 'doctor' });
    await addReading(doctor, reading()).expect(403);
  });
});

describe('POST /api/readings', () => {
  let patient;
  beforeEach(async () => {
    patient = await createUser();
  });

  it('creates a reading', async () => {
    const res = await addReading(patient, reading({ value: '125' })).expect(201);
    expect(res.body.reading).toMatchObject({
      date: daysAgo(1),
      slot: 'morning_fasting',
      value: 125,
    });
  });

  it('accepts today', async () => {
    await addReading(patient, reading({ date: today() })).expect(201);
  });

  it.each([
    [{ value: undefined }, 'Please enter a glucose value.'],
    [{ value: '' }, 'Please enter a glucose value.'],
    [{ value: 39 }, 'Value must be between 40 and 600 mg/dl.'],
    [{ value: 601 }, 'Value must be between 40 and 600 mg/dl.'],
    [{ value: 99.5 }, 'Value must be between 40 and 600 mg/dl.'],
    [{ value: 'abc' }, 'Value must be between 40 and 600 mg/dl.'],
    [{ date: '2026-02-30' }, 'Please enter a valid date.'],
    [{ slot: 'midnight_snack' }, 'Please choose a time slot.'],
  ])('rejects %j', async (overrides, message) => {
    const res = await addReading(patient, reading(overrides)).expect(400);
    expect(res.body.error.message).toBe(message);
  });

  it('rejects future dates', async () => {
    const res = await addReading(patient, reading({ date: addDays(today(), 1) })).expect(400);
    expect(res.body.error).toEqual({ message: 'Date cannot be in the future.', field: 'date' });
  });

  it('allows only one reading per slot per day', async () => {
    await addReading(patient, reading({ slot: 'after_lunch' })).expect(201);
    const res = await addReading(patient, reading({ slot: 'after_lunch', value: 150 })).expect(409);
    expect(res.body.error.message).toBe('You already have an After lunch reading for this date.');
  });

  it('allows the same slot on a different day', async () => {
    await addReading(patient, reading({ date: daysAgo(1) })).expect(201);
    await addReading(patient, reading({ date: daysAgo(2) })).expect(201);
  });

  it('allows at most four readings per day', async () => {
    for (const slot of ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner']) {
      await addReading(patient, reading({ slot })).expect(201);
    }
    const res = await addReading(patient, reading({ slot: 'after_lunch' })).expect(409);
    expect(res.body.error.message).toBe('You can add only 4 readings per day.');
  });

  it('turns a race on the same slot into the friendly message', async () => {
    const results = await Promise.all([
      addReading(patient, reading({ slot: 'after_dinner' })),
      addReading(patient, reading({ slot: 'after_dinner' })),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });
});

describe('PUT /api/readings/:id', () => {
  let patient;
  let existing;
  beforeEach(async () => {
    patient = await createUser();
    existing = (await addReading(patient, reading())).body.reading;
  });

  it('updates value without tripping over its own slot', async () => {
    const res = await patient
      .auth(api().put(`/api/readings/${existing.id}`))
      .send(reading({ value: 180 }))
      .expect(200);
    expect(res.body.reading.value).toBe(180);
  });

  it('refuses to move onto a slot that is already taken', async () => {
    await addReading(patient, reading({ slot: 'after_dinner' })).expect(201);
    const res = await patient
      .auth(api().put(`/api/readings/${existing.id}`))
      .send(reading({ slot: 'after_dinner' }))
      .expect(409);
    expect(res.body.error.message).toBe('You already have an After dinner reading for this date.');
  });

  it('checks the daily limit on the day it is moved to', async () => {
    for (const slot of ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner']) {
      await addReading(patient, reading({ date: daysAgo(3), slot })).expect(201);
    }
    const res = await patient
      .auth(api().put(`/api/readings/${existing.id}`))
      .send(reading({ date: daysAgo(3) }))
      .expect(409);
    expect(res.body.error.message).toBe('You can add only 4 readings per day.');
  });

  it('returns 404 for ids that are not numbers', async () => {
    await patient.auth(api().put('/api/readings/abc')).send(reading()).expect(404);
  });
});

describe('ownership', () => {
  it("hides one user's readings from another", async () => {
    const asha = await createUser();
    const ravi = await createUser();
    const { id } = (await addReading(asha, reading())).body.reading;

    const list = await ravi.auth(api().get('/api/readings')).expect(200);
    expect(list.body.data).toEqual([]);

    await ravi
      .auth(api().put(`/api/readings/${id}`))
      .send(reading({ value: 300 }))
      .expect(404);
    await ravi.auth(api().delete(`/api/readings/${id}`)).expect(404);
    await asha.auth(api().delete(`/api/readings/${id}`)).expect(204);
  });
});

describe('GET /api/readings pagination', () => {
  it('pages newest first with a stable order', async () => {
    const patient = await createUser();
    const slots = ['morning_fasting', 'after_breakfast', 'after_lunch'];
    for (const day of [1, 2]) {
      for (const slot of slots) {
        await addReading(patient, reading({ date: daysAgo(day), slot })).expect(201);
      }
    }

    const page1 = await patient.auth(api().get('/api/readings?page=1&limit=4')).expect(200);
    const page2 = await patient.auth(api().get('/api/readings?page=2&limit=4')).expect(200);
    const page3 = await patient.auth(api().get('/api/readings?page=3&limit=4')).expect(200);

    expect(page1.body.pagination).toEqual({ page: 1, limit: 4, total: 6, totalPages: 2 });
    expect(page1.body.data.map((r) => [r.date, r.slot])).toEqual([
      [daysAgo(1), 'morning_fasting'],
      [daysAgo(1), 'after_breakfast'],
      [daysAgo(1), 'after_lunch'],
      [daysAgo(2), 'morning_fasting'],
    ]);
    expect(page2.body.data).toHaveLength(2);
    expect(page3.body.data).toEqual([]);
    expect(page3.body.pagination.total).toBe(6);
  });

  it('validates query parameters', async () => {
    const patient = await createUser();
    await patient.auth(api().get('/api/readings?page=0')).expect(400);
    await patient.auth(api().get('/api/readings?limit=500')).expect(400);
    await patient.auth(api().get('/api/readings?from=2026-10-10&to=2026-10-01')).expect(400);
  });
});
