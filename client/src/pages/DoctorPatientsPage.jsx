import { Link } from 'react-router';

import { doctorApi } from '../api/endpoints.js';
import EmptyState from '../components/EmptyState.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { formatDate } from '../utils/format.js';

export default function DoctorPatientsPage() {
  const { data, error, loading } = useAsync(() => doctorApi.listPatients(), []);
  const patients = data?.patients ?? [];

  return (
    <div className="page">
      <h1>Your patients</h1>
      <section className="card">
        {error && (
          <p className="form-error" role="alert">
            {error.message}
          </p>
        )}
        {loading && <p className="muted">Loading patients…</p>}
        {!loading && patients.length === 0 && (
          <EmptyState title="No patients yet.">
            Patients appear here once they share their reports with your email address.
          </EmptyState>
        )}
        {patients.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Patient</th>
                  <th scope="col">Email</th>
                  <th scope="col">Last reading</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => (
                  <tr key={patient.id}>
                    <td>
                      <Link to={`/patients/${patient.id}`}>{patient.name}</Link>
                    </td>
                    <td className="muted">{patient.email}</td>
                    <td>{patient.lastReadingDate ? formatDate(patient.lastReadingDate) : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
