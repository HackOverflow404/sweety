import { apiRequest } from './client.js';

export const authApi = {
  register: (input) => apiRequest('/auth/register', { method: 'POST', body: input }),
  login: (input) => apiRequest('/auth/login', { method: 'POST', body: input }),
  me: () => apiRequest('/auth/me'),
};

export const readingsApi = {
  list: (params) => apiRequest('/readings', { params }),
  create: (input) => apiRequest('/readings', { method: 'POST', body: input }),
  update: (id, input) => apiRequest(`/readings/${id}`, { method: 'PUT', body: input }),
  remove: (id) => apiRequest(`/readings/${id}`, { method: 'DELETE' }),
};

export const reportsApi = {
  get: (date) => apiRequest('/reports', { params: { date } }),
};

export const remindersApi = {
  list: () => apiRequest('/reminders'),
};

export const sharingApi = {
  listDoctors: () => apiRequest('/sharing/doctors'),
  addDoctor: (email) => apiRequest('/sharing/doctors', { method: 'POST', body: { email } }),
  removeDoctor: (doctorId) => apiRequest(`/sharing/doctors/${doctorId}`, { method: 'DELETE' }),
};

export const doctorApi = {
  listPatients: () => apiRequest('/doctor/patients'),
  getPatientReports: (patientId, date) =>
    apiRequest(`/doctor/patients/${patientId}/reports`, { params: { date } }),
};
