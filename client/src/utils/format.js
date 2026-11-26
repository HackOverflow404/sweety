import { todayInTimeZone } from '@sweety/shared';

// Spelled out rather than using Intl: browsers disagree on short month names ("Sep" vs "Sept").
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-10-15' -> '15 Oct 2026' */
export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** A full timestamp (e.g. created_at) shown as a date in the viewer's own time zone. */
export function formatTimestampDate(timestamp) {
  const date = new Date(timestamp);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** '2026-10-01', '2026-10-15' -> '1 Oct – 15 Oct 2026' */
export function formatDateRange(from, to) {
  if (from === to) return formatDate(from);
  const [fromDay, fromMonth, fromYear] = formatDate(from).split(' ');
  const end = formatDate(to);
  return fromYear === end.split(' ')[2]
    ? `${fromDay} ${fromMonth} – ${end}`
    : `${formatDate(from)} – ${end}`;
}

export function formatAverage(value) {
  return value === null || value === undefined ? '–' : value.toFixed(1);
}

export function localToday() {
  return todayInTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
}
