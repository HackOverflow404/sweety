import { Link, useParams } from 'react-router';

import { doctorApi } from '../api/endpoints.js';
import ReportDatePicker from '../components/ReportDatePicker.jsx';
import ReportsView from '../components/ReportsView.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useReportDate } from '../hooks/useReportDate.js';

export default function DoctorPatientReportsPage() {
  const { patientId } = useParams();
  const [date, setDate] = useReportDate();
  const { data, error, loading } = useAsync(
    () => doctorApi.getPatientReports(patientId, date),
    [patientId, date],
  );

  return (
    <div className="page">
      <Link to="/patients" className="back-link">
        ← All patients
      </Link>
      <div className="page-header">
        <h1>{data?.patient.name ?? 'Patient reports'}</h1>
        <ReportDatePicker value={date} onChange={setDate} />
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error.message}
        </p>
      )}
      {loading && !data && <p className="muted">Loading reports…</p>}
      {data && <ReportsView reports={data} />}
    </div>
  );
}
