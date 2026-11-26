import { SLOTS, TARGET_RANGE } from '@sweety/shared';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const SLOT_COLORS = {
  morning_fasting: '#2563eb',
  after_breakfast: '#d97706',
  after_lunch: '#059669',
  after_dinner: '#c026d3',
};

/** One row per day of the month up to the selected date, one column per slot. */
export function buildChartRows(series, monthStart, selectedDate) {
  const lastDay = Number(selectedDate.slice(8, 10));
  const prefix = monthStart.slice(0, 8);
  const rows = Array.from({ length: lastDay }, (_, index) => ({
    day: index + 1,
    date: `${prefix}${String(index + 1).padStart(2, '0')}`,
  }));

  for (const reading of series) {
    const row = rows[Number(reading.date.slice(8, 10)) - 1];
    if (row) row[reading.slot] = reading.value;
  }
  return rows;
}

export default function MonthChart({ series, monthStart, selectedDate }) {
  const rows = buildChartRows(series, monthStart, selectedDate);

  return (
    <section className="card" aria-label="Readings this month chart">
      <h2>This month</h2>
      <p className="muted chart-caption">
        Shaded band: {TARGET_RANGE.low}–{TARGET_RANGE.high} mg/dl target range
      </p>
      <div className="chart">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={rows} margin={{ top: 8, right: 16, bottom: 0, left: -8 }}>
            <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
            <ReferenceArea y1={TARGET_RANGE.low} y2={TARGET_RANGE.high} fill="#16a34a" fillOpacity={0.07} />
            <XAxis dataKey="day" tickLine={false} />
            <YAxis domain={[0, 'auto']} tickLine={false} width={48} />
            <Tooltip labelFormatter={(day) => `Day ${day}`} formatter={(value) => `${value} mg/dl`} />
            <Legend itemSorter={null} />
            {SLOTS.map((slot) => (
              <Line
                key={slot.value}
                type="linear"
                dataKey={slot.value}
                name={slot.label}
                stroke={SLOT_COLORS[slot.value]}
                strokeWidth={2}
                dot={{ r: 2.5 }}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
