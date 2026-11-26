import { useState } from 'react';

import { sharingApi } from '../api/endpoints.js';
import EmptyState from '../components/EmptyState.jsx';
import FieldError from '../components/FieldError.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { formatTimestampDate } from '../utils/format.js';

export default function SharingPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { data, error: loadError, reload } = useAsync(() => sharingApi.listDoctors(), []);

  async function handleShare(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await sharingApi.addDoctor(email);
      setEmail('');
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(doctor) {
    if (!window.confirm(`Stop sharing your reports with ${doctor.name}?`)) return;
    try {
      await sharingApi.removeDoctor(doctor.id);
      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  const doctors = data?.doctors ?? [];

  return (
    <div className="page">
      <h1>Share with your doctor</h1>
      <p className="muted">
        Doctors you add here can see your reports. They can&apos;t change your readings, and you can
        stop sharing at any time.
      </p>

      <section className="card">
        <h2>Add a doctor</h2>
        <form className="inline-form" onSubmit={handleShare} noValidate>
          <div className="field">
            <label htmlFor="doctor-email">Doctor&apos;s email</label>
            <input
              id="doctor-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="doctor@clinic.com"
              aria-describedby={error ? 'doctor-email-error' : undefined}
            />
          </div>
          <button type="submit" className="button" disabled={saving || !email.trim()}>
            {saving ? 'Sharing…' : 'Share reports'}
          </button>
        </form>
        <FieldError id="doctor-email-error" message={error || loadError?.message} />
      </section>

      <section className="card">
        <h2>Shared with</h2>
        {doctors.length === 0 ? (
          <EmptyState title="You aren't sharing your reports with anyone." />
        ) : (
          <ul className="list">
            {doctors.map((doctor) => (
              <li key={doctor.id} className="list__item">
                <div>
                  <strong>{doctor.name}</strong>
                  <div className="muted">
                    {doctor.email} · since {formatTimestampDate(doctor.sharedAt)}
                  </div>
                </div>
                <button
                  type="button"
                  className="link-button link-button--danger"
                  onClick={() => handleRemove(doctor)}
                >
                  Stop sharing
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
