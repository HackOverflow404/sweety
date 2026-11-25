import { query } from '../../db/pool.js';

export async function listDoctorsForPatient(patientId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, dp.created_at AS "sharedAt"
     FROM doctor_patients dp
     JOIN users u ON u.id = dp.doctor_id
     WHERE dp.patient_id = $1
     ORDER BY u.name`,
    [patientId],
  );
  return rows;
}

export async function listPatientsForDoctor(doctorId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, dp.created_at AS "sharedAt",
            (SELECT MAX(r.reading_date) FROM readings r WHERE r.user_id = u.id) AS "lastReadingDate"
     FROM doctor_patients dp
     JOIN users u ON u.id = dp.patient_id
     WHERE dp.doctor_id = $1
     ORDER BY u.name`,
    [doctorId],
  );
  return rows;
}

export async function findSharedPatient(doctorId, patientId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email
     FROM doctor_patients dp
     JOIN users u ON u.id = dp.patient_id
     WHERE dp.doctor_id = $1 AND dp.patient_id = $2`,
    [doctorId, patientId],
  );
  return rows[0] ?? null;
}

export async function addShare(doctorId, patientId) {
  await query(
    `INSERT INTO doctor_patients (doctor_id, patient_id) VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [doctorId, patientId],
  );
}

export async function removeShare(doctorId, patientId) {
  const { rowCount } = await query(
    'DELETE FROM doctor_patients WHERE doctor_id = $1 AND patient_id = $2',
    [doctorId, patientId],
  );
  return rowCount > 0;
}
