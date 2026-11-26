import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import Layout from './components/Layout.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import DoctorPatientReportsPage from './pages/DoctorPatientReportsPage.jsx';
import DoctorPatientsPage from './pages/DoctorPatientsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ReadingsPage from './pages/ReadingsPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SharingPage from './pages/SharingPage.jsx';
import GuestRoute from './routes/GuestRoute.jsx';
import { homePathFor } from './routes/paths.js';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

function HomeRedirect() {
  const { user, checkingSession } = useAuth();
  if (checkingSession) return null;
  return <Navigate to={user ? homePathFor(user) : '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />

          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute role="patient" />}>
            <Route element={<Layout />}>
              <Route path="/readings" element={<ReadingsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/sharing" element={<SharingPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute role="doctor" />}>
            <Route element={<Layout />}>
              <Route path="/patients" element={<DoctorPatientsPage />} />
              <Route path="/patients/:patientId" element={<DoctorPatientReportsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
