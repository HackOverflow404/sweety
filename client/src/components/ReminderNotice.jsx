import { remindersApi } from '../api/endpoints.js';
import { useAsync } from '../hooks/useAsync.js';
import { formatDate } from '../utils/format.js';

/** Shows days from the last week that the daily reminder job flagged as incomplete. */
export default function ReminderNotice({ refreshKey }) {
  const { data } = useAsync(() => remindersApi.list(), [refreshKey]);
  const reminders = data?.reminders ?? [];
  if (reminders.length === 0) return null;

  return (
    <aside className="notice" aria-label="Missed readings">
      <strong>Missed readings: </strong>
      {reminders
        .map((reminder) => `${formatDate(reminder.date)} (${reminder.readingsCount} of 4)`)
        .join(', ')}
    </aside>
  );
}
