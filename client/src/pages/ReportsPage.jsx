import { reportsApi } from '../api/endpoints.js';
import ReportDatePicker from '../components/ReportDatePicker.jsx';
import ReportsView from '../components/ReportsView.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useReportDate } from '../hooks/useReportDate.js';

export default function ReportsPage() {
  const [date, setDate] = useReportDate();
  const { data, error, loading } = useAsync(() => reportsApi.get(date), [date]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Reports</h1>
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
