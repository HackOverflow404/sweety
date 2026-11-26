import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuth } from '../context/AuthContext.jsx';

export function homePathFor(user) {
  return user?.role === 'doctor' ? '/patients' : '/readings';
}

/** Renders child routes only for logged-in users, optionally limited to one role. */
export default function ProtectedRoute({ role }) {
  const { user, checkingSession } = useAuth();
  const location = useLocation();

  if (checkingSession) {
    return <p className="page-status">Loading…</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to={homePathFor(user)} replace />;
  }
  return <Outlet />;
}
