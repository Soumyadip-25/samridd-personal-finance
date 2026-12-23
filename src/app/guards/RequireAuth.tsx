import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthProvider';

interface RequireAuthProps {
  requireProfile?: boolean;
}

export function RequireAuth({ requireProfile = false }: RequireAuthProps) {
  const { user, profiles, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mocha-surface">
        <div
          className="w-8 h-8 rounded-full border-3 animate-spin"
          style={{ borderColor: '#6E1D27', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!user.emailVerified) {
    return <Navigate to="/verify-email" state={{ email: user.email }} replace />;
  }

  if (requireProfile && profiles.length === 0) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
