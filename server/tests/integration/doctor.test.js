import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { closeDatabase, resetDatabase } from '../helpers/db.js';
import { addReading, api, createUser, daysAgo } from '../helpers/api.js';

beforeEach(resetDatabase);
afterAll(closeDatabase);

describe('doctor access', () => {
  let patient;
  let doctor;

  beforeEach(async () => {
    patient = await createUser({ name: 'Asha' });
    doctor = await createUser({ name: 'Dr. Mehta', email: 'mehta@clinic.com', role: 'doctor' });
    await addReading(patient, { date: daysAgo(1), slot: 'after_lunch', value: 150 }).expect(201);
  });

  const share = () =>
    patient.auth(api().post('/api/sharing/doctors')).send({ email: 'Mehta@Clinic.com' });

  it('sees nothing until the patient shares', async () => {
    const list = await doctor.auth(api().get('/api/doctor/patients')).expect(200);
    expect(list.body.patients).toEqual([]);

    await doctor
      .auth(api().get(`/api/doctor/patients/${patient.user.id}/reports?date=${daysAgo(1)}`))
      .expect(404);
  });

  it("can view a sharing patient's reports", async () => {
    await share().expect(201);

    const list = await doctor.auth(api().get('/api/doctor/patients')).expect(200);
    expect(list.body.patients).toEqual([
      expect.objectContaining({ id: patient.user.id, name: 'Asha', lastReadingDate: daysAgo(1) }),
    ]);

    const res = await doctor
      .auth(api().get(`/api/doctor/patients/${patient.user.id}/reports?date=${daysAgo(1)}`))
      .expect(200);
    expect(res.body.patient.name).toBe('Asha');
    expect(res.body.daily).toMatchObject({ count: 1, avg: 150 });
  });

  it('loses access when the patient stops sharing', async () => {
    await share().expect(201);
    await patient.auth(api().delete(`/api/sharing/doctors/${doctor.user.id}`)).expect(204);

    await doctor.auth(api().get(`/api/doctor/patients/${patient.user.id}/reports`)).expect(404);
  });

  it('only allows sharing with doctor accounts', async () => {
    const other = await createUser({ email: 'friend@example.com' });
    const res = await patient
      .auth(api().post('/api/sharing/doctors'))
      .send({ email: other.user.email })
      .expect(404);
    expect(res.body.error.message).toBe("We couldn't find a doctor account with that email.");
  });

  it('keeps patients and doctors on their own routes', async () => {
    await patient.auth(api().get('/api/doctor/patients')).expect(403);
    await doctor.auth(api().get('/api/reports')).expect(403);
    await doctor.auth(api().get('/api/sharing/doctors')).expect(403);
  });
});
