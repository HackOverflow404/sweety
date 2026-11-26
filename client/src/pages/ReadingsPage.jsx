import { useState } from 'react';

import { readingsApi } from '../api/endpoints.js';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';
import ReadingForm from '../components/ReadingForm.jsx';
import ReadingTable from '../components/ReadingTable.jsx';
import ReminderNotice from '../components/ReminderNotice.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { formatDate } from '../utils/format.js';

const PAGE_SIZE = 10;

export default function ReadingsPage() {
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [changeCount, setChangeCount] = useState(0);
  const [actionError, setActionError] = useState('');

  const { data, error, loading } = useAsync(
    () => readingsApi.list({ page, limit: PAGE_SIZE }),
    [page, changeCount],
  );

  const refresh = () => setChangeCount((count) => count + 1);

  async function handleCreate(input) {
    await readingsApi.create(input);
    // Jump to the first page so the new reading is visible.
    setPage(1);
    refresh();
  }

  async function handleUpdate(input) {
    await readingsApi.update(editing.id, input);
    setEditing(null);
    refresh();
  }

  async function handleDelete(reading) {
    if (!window.confirm(`Delete the reading from ${formatDate(reading.date)}?`)) return;
    setActionError('');
    try {
      await readingsApi.remove(reading.id);
      if (editing?.id === reading.id) setEditing(null);
      // Step back if we just removed the last item on this page.
      if (data.data.length === 1 && page > 1) setPage(page - 1);
      refresh();
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <div className="page">
      <h1>Readings</h1>
      <ReminderNotice refreshKey={changeCount} />

      <section className="card">
        <h2>{editing ? 'Edit reading' : 'Add a reading'}</h2>
        <ReadingForm
          key={editing?.id ?? 'new'}
          reading={editing}
          onSubmit={editing ? handleUpdate : handleCreate}
          onCancel={() => setEditing(null)}
        />
      </section>

      <section className="card">
        <h2>History</h2>
        {actionError && (
          <p className="form-error" role="alert">
            {actionError}
          </p>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error.message}
          </p>
        )}
        {loading && !data && <p className="muted">Loading readings…</p>}
        {data && data.data.length === 0 && (
          <EmptyState title="No readings yet.">Add your first reading above.</EmptyState>
        )}
        {data && data.data.length > 0 && (
          <>
            <ReadingTable
              readings={data.data}
              editingId={editing?.id}
              onEdit={(reading) => {
                setEditing(reading);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDelete={handleDelete}
            />
            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
