import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Page not found</h1>
        <p className="muted">The page you were looking for doesn&apos;t exist.</p>
        <Link to="/">Go home</Link>
      </div>
    </div>
  );
}
