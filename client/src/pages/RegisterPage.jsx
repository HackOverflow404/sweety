import { PASSWORD_MIN_LENGTH } from '@sweety/shared';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import AuthLayout from '../components/AuthLayout.jsx';
import FieldError from '../components/FieldError.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { homePathFor } from '../routes/paths.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient' });
  const [error, setError] = useState({ field: null, message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const fieldError = (field) => (error.field === field ? error.message : '');

  async function handleSubmit(event) {
    event.preventDefault();
    setError({ field: null, message: '' });
    setSubmitting(true);
    try {
      const user = await register(form);
      navigate(homePathFor(user), { replace: true });
    } catch (err) {
      setError({ field: err.field, message: err.message });
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form className="stack" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={handleChange}
          />
          <FieldError id="name-error" message={fieldError('name')} />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
          />
          <FieldError id="email-error" message={fieldError('email')} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
          />
          <p className="hint">At least {PASSWORD_MIN_LENGTH} characters.</p>
          <FieldError id="password-error" message={fieldError('password')} />
        </div>
        <fieldset className="field">
          <legend>I am a</legend>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="role"
                value="patient"
                checked={form.role === 'patient'}
                onChange={handleChange}
              />
              Patient
            </label>
            <label>
              <input
                type="radio"
                name="role"
                value="doctor"
                checked={form.role === 'doctor'}
                onChange={handleChange}
              />
              Doctor
            </label>
          </div>
        </fieldset>
        {error.message && !error.field && (
          <p className="form-error" role="alert">
            {error.message}
          </p>
        )}
        <button type="submit" className="button button--block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
