import { Navigate, Outlet } from 'react-router';

import { useAuth } from '../context/AuthContext.jsx';
import { homePathFor } from './ProtectedRoute.jsx';

/** Login and register pages: send already logged-in users to their home page. */
export default function GuestRoute() {
  const { user, checkingSession } = useAuth();
  if (checkingSession) return <p className="page-status">Loading…</p>;
  return user ? <Navigate to={homePathFor(user)} replace /> : <Outlet />;
}
