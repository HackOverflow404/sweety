import { formatAverage, formatDateRange } from '../utils/format.js';
import EmptyState from './EmptyState.jsx';

export default function ReportCard({ title, report, children }) {
  const headingId = `report-${title.toLowerCase().replace(/\W+/g, '-')}`;

  return (
    <section className="card report-card" aria-labelledby={headingId}>
      <header className="report-card__header">
        <h2 id={headingId}>{title}</h2>
        <p className="muted">{formatDateRange(report.from, report.to)}</p>
      </header>

      {report.count === 0 ? (
        <EmptyState title="No readings in this period.">
          Add readings for these dates to see the summary here.
        </EmptyState>
      ) : (
        <>
          <dl className="stats">
            <div className="stat">
              <dt>Average</dt>
              <dd>{formatAverage(report.avg)}</dd>
            </div>
            <div className="stat">
              <dt>Highest</dt>
              <dd>{report.max}</dd>
            </div>
            <div className="stat">
              <dt>Lowest</dt>
              <dd>{report.min}</dd>
            </div>
            <div className="stat">
              <dt>Readings</dt>
              <dd>{report.count}</dd>
            </div>
          </dl>
          {children}
        </>
      )}
    </section>
  );
}
