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
