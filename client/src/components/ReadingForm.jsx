import {
  GLUCOSE_MAX,
  GLUCOSE_MIN,
  MESSAGES,
  SLOTS,
  validateReadingInput,
} from '@sweety/shared';
import { useState } from 'react';

import { localToday } from '../utils/format.js';
import FieldError from './FieldError.jsx';

function initialValues(reading) {
  return {
    date: reading?.date ?? localToday(),
    slot: reading?.slot ?? '',
    value: reading ? String(reading.value) : '',
  };
}

/**
 * Add or edit a reading. Runs the same checks as the API before submitting, and shows the
 * API's message next to the right field if the server still rejects it (e.g. a duplicate slot).
 */
export default function ReadingForm({ reading = null, onSubmit, onCancel }) {
  const isEditing = Boolean(reading);
  const [values, setValues] = useState(() => initialValues(reading));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const today = localToday();

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const { data, error } = validateReadingInput(values);
    if (error) {
      setErrors({ [error.field]: error.message });
      return;
    }
    if (data.date > today) {
      setErrors({ date: MESSAGES.dateInFuture });
      return;
    }

    setSaving(true);
    try {
      await onSubmit(data);
      if (!isEditing) {
        // Keep the date: people usually log several readings for the same day.
        setValues((current) => ({ ...current, slot: '', value: '' }));
      }
      setErrors({});
    } catch (err) {
      if (err.field && ['date', 'slot', 'value'].includes(err.field)) {
        setErrors({ [err.field]: err.message });
      } else {
        setFormError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  const fieldProps = (name) => ({
    id: `reading-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `reading-${name}-error` : undefined,
  });

  return (
    <form className="reading-form" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <div className="field">
          <label htmlFor="reading-date">Date</label>
          <input type="date" max={today} {...fieldProps('date')} />
          <FieldError id="reading-date-error" message={errors.date} />
        </div>

        <div className="field">
          <label htmlFor="reading-slot">Time slot</label>
          <select {...fieldProps('slot')}>
            <option value="">Choose a slot</option>
            {SLOTS.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}
              </option>
            ))}
          </select>
          <FieldError id="reading-slot-error" message={errors.slot} />
        </div>

        <div className="field">
          <label htmlFor="reading-value">Glucose (mg/dl)</label>
          <input
            type="number"
            inputMode="numeric"
            min={GLUCOSE_MIN}
            max={GLUCOSE_MAX}
            step="1"
            placeholder="e.g. 110"
            {...fieldProps('value')}
          />
          <FieldError id="reading-value-error" message={errors.value} />
        </div>
      </div>

      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" className="button" disabled={saving}>
          {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add reading'}
        </button>
        {isEditing && (
          <button type="button" className="button button--ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
