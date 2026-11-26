import { getSlotLabel } from '@sweety/shared';
import { lazy, Suspense } from 'react';

import GlucoseValue from './GlucoseValue.jsx';
import ReportCard from './ReportCard.jsx';

// Recharts is the biggest dependency by far, so only load it on pages that show a chart.
const MonthChart = lazy(() => import('./MonthChart.jsx'));

/** The three reports plus the chart. Used by patients and by doctors viewing a patient. */
export default function ReportsView({ reports }) {
  return (
    <div className="reports">
      <div className="report-grid">
        <ReportCard title="Daily" report={reports.daily}>
          <ul className="daily-readings">
            {reports.daily.readings.map((reading) => (
              <li key={reading.id}>
                <span>{getSlotLabel(reading.slot)}</span>
                <GlucoseValue value={reading.value} />
              </li>
            ))}
          </ul>
        </ReportCard>
        <ReportCard title="Month to date" report={reports.monthToDate} />
        <ReportCard title="Previous month" report={reports.previousMonth} />
      </div>

      {reports.series.length > 0 && (
        <Suspense fallback={<div className="card muted">Loading chart…</div>}>
          <MonthChart
            series={reports.series}
            monthStart={reports.monthToDate.from}
            selectedDate={reports.date}
          />
        </Suspense>
      )}
    </div>
  );
}
