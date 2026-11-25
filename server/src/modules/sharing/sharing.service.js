import AppError from '../../lib/AppError.js';
import { findUserByEmailAndRole } from '../users/users.repository.js';
import * as sharingRepository from './sharing.repository.js';

export function listMyDoctors(patientId) {
  return sharingRepository.listDoctorsForPatient(patientId);
}

export async function shareWithDoctor(patientId, doctorEmail) {
  const doctor = await findUserByEmailAndRole(doctorEmail, 'doctor');
  if (!doctor) {
    throw AppError.notFound("We couldn't find a doctor account with that email.");
  }

  await sharingRepository.addShare(doctor.id, patientId);
  return sharingRepository.listDoctorsForPatient(patientId);
}

export async function stopSharing(patientId, doctorId) {
  const removed = await sharingRepository.removeShare(doctorId, patientId);
  if (!removed) {
    throw AppError.notFound('You are not sharing your reports with this doctor.');
  }
}
