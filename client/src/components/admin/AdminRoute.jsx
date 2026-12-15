import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ForbiddenPage from '../../pages/ForbiddenPage';
import { PageSpinner } from '../ui/Skeletons';

/**
 * Client-side guard for admin routes. The API independently enforces
 * authentication and the ADMIN role on every privileged endpoint.
 */
export default function AdminRoute({ children }) {
  const { user, initializing, isAdmin } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <PageSpinner label="Checking your access…" />
      </div>
    );
  }

  if (!user) {
    const redirect = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  if (!isAdmin) return <ForbiddenPage />;

  return children;
}
