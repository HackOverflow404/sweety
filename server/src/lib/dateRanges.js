function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

/**
 * Date ranges for the three reports, given the selected date (YYYY-MM-DD).
 * All maths is done in UTC so the server's own time zone can never shift a day.
 */
export function getReportRanges(selectedDate) {
  const [year, month] = selectedDate.split('-').map(Number);

  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  // Day 0 of a month is the last day of the month before it; Date.UTC also rolls January back a year.
  const previousMonthStart = new Date(Date.UTC(year, month - 2, 1));
  const previousMonthEnd = new Date(Date.UTC(year, month - 1, 0));

  return {
    daily: { from: selectedDate, to: selectedDate },
    monthToDate: { from: toIsoDate(monthStart), to: selectedDate },
    previousMonth: { from: toIsoDate(previousMonthStart), to: toIsoDate(previousMonthEnd) },
  };
}

/** Adds (or subtracts) whole days to a YYYY-MM-DD date. */
export function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}
