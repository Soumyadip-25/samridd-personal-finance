import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { verifyEmailToken } from '../api/authApi';
import { useAuth } from '@/app/providers/AuthProvider';

export default function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshAuth } = useAuth();
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;

    const processCallback = async () => {
      try {
        const next = searchParams.get('next');
        const token = searchParams.get('token');
        const type = searchParams.get('type');

        if (token) {
          await verifyEmailToken(token);
        }

        const { user, profiles } = await refreshAuth();
        if (!active) return;

        if (type === 'recovery' || next === '/reset-password') {
          navigate('/reset-password', { replace: true });
          return;
        }

        if (!user) {
          setErrorMsg('Authentication link is invalid or expired. Please sign in again.');
          return;
        }

        if (!user.emailVerified) {
          navigate('/verify-email', { state: { email: user.email }, replace: true });
          return;
        }

        if (profiles.length === 0) {
          toast.success('Email verified! Create your first financial profile to begin.');
          navigate('/onboarding', { replace: true });
        } else {
          const defaultProfile = profiles.find((p) => p.isDefault) ?? profiles[0];
          navigate(`/p/${defaultProfile?.id ?? 'default'}/home`, { replace: true });
        }
      } catch (err) {
        if (!active) return;
        setErrorMsg(err instanceof Error ? err.message : 'Unable to complete verification.');
      }
    };

    void processCallback();

    return () => {
      active = false;
    };
  }, [navigate, refreshAuth, searchParams]);

  if (errorMsg) {
    return (
      <div className="w-full flex flex-col items-center text-center py-4 space-y-3">
        <h1 className="font-serif font-bold text-[22px]" style={{ color: '#5F1620' }}>
          Verification Issue
        </h1>
        <p className="text-[12.5px]" style={{ color: '#3A2926' }}>
          {errorMsg}
        </p>
        <Link
          to="/login"
          className="samridd-auth-primary-btn px-6 h-[40px] rounded-full text-[13px] font-semibold inline-flex items-center justify-center"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center justify-center py-8 gap-3">
      <div
        className="w-8 h-8 rounded-full border-3 animate-spin"
        style={{ borderColor: '#6E1D27', borderTopColor: 'transparent' }}
      />
      <p className="text-[13px] font-medium" style={{ color: '#4A3833' }}>
        Completing your sign-in securely...
      </p>
    </div>
  );
}
