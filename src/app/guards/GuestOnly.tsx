import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthProvider';

/**
 * Prevents already signed-in & verified users from lingering on /login or /signup.
 */
export function GuestOnly() {
  const { user, profiles, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="w-full flex items-center justify-center py-10">
        <div
          className="w-7 h-7 rounded-full border-3 animate-spin"
          style={{ borderColor: '#6E1D27', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  if (user && user.emailVerified) {
    if (profiles.length === 0) {
      return <Navigate to="/onboarding" replace />;
    }
    const defaultProfile = profiles.find((p) => p.isDefault) ?? profiles[0];
    return <Navigate to={`/p/${defaultProfile?.id ?? 'default'}/home`} replace />;
  }

  return <Outlet />;
}
