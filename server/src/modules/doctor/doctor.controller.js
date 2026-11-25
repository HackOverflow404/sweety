import AppError from '../../lib/AppError.js';
import { parseIdParam } from '../../lib/validation.js';
import { getReports, resolveReportDate } from '../reports/reports.service.js';
import { findSharedPatient, listPatientsForDoctor } from '../sharing/sharing.repository.js';

const PATIENT_NOT_FOUND = 'Patient not found.';

export async function listPatients(req, res) {
  res.json({ patients: await listPatientsForDoctor(req.user.id) });
}

export async function getPatientReports(req, res) {
  const patientId = parseIdParam(req.params.patientId, PATIENT_NOT_FOUND);

  // 404 rather than 403 so a doctor can't probe which patient ids exist.
  const patient = await findSharedPatient(req.user.id, patientId);
  if (!patient) {
    throw AppError.notFound(PATIENT_NOT_FOUND);
  }

  const date = resolveReportDate(req.query.date, req.timeZone);
  const reports = await getReports(patient.id, date);
  res.json({ patient, ...reports });
}
