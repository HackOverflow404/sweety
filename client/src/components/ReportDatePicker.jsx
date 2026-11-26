import { localToday } from '../utils/format.js';

export default function ReportDatePicker({ value, onChange }) {
  return (
    <div className="field field--inline">
      <label htmlFor="report-date">Report date</label>
      <input
        id="report-date"
        type="date"
        value={value}
        max={localToday()}
        onChange={(event) => event.target.value && onChange(event.target.value)}
      />
    </div>
  );
}
