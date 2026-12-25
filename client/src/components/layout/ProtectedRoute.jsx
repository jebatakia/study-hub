import { Navigate, Outlet, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import Loader from '../common/Loader';

/** Guests go to /login; logged-in users with the wrong role go Home (403). FR-UM-05 */
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const forbidden = user && roles && !roles.includes(user.role);

  useEffect(() => {
    if (forbidden) toast.error('You do not have access to that page');
  }, [forbidden]);

  if (loading) return <Loader full />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (forbidden) return <Navigate to="/" replace />;
  return <Outlet />;
}

/** Login/Register: a logged-in user is sent to their home page */
export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loader full />;
  if (user) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}

export function homeFor(role) {
  if (role === 'provider') return '/provider/dashboard';
  if (role === 'admin') return '/admin';
  return '/student/dashboard';
}
