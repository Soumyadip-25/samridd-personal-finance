import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { GoogleIcon } from '../components/GoogleIcon';
import { signInWithEmail, signInWithGoogle } from '../api/authApi';
import { useAuth } from '@/app/providers/AuthProvider';
import { isValidEmail, stripSpaces } from '../utils/validation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshAuth } = useAuth();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const preventSpace = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (/\s/.test(email) || /\s/.test(password)) {
      setErrorMsg('Spaces are not allowed in email or password.');
      return;
    }

    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const result = await signInWithEmail(email, password);
      if (!result.emailVerified) {
        navigate('/verify-email', { state: { email: result.user.email } });
        return;
      }

      const { profiles } = await refreshAuth();
      toast.success(`Welcome back, ${result.user.fullName.split(' ')[0]}!`);

      if (profiles.length === 0) {
        navigate('/onboarding', { replace: true });
      } else if (
        fromPath &&
        (fromPath.startsWith('/p/') || fromPath.startsWith('/settings'))
      ) {
        navigate(fromPath, { replace: true });
      } else {
        const defaultProfile = profiles.find((p) => p.isDefault) ?? profiles[0];
        navigate(`/p/${defaultProfile?.id ?? 'default'}/home`, { replace: true });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in right now.';
      if (message === 'EMAIL_NOT_VERIFIED') {
        toast.info('Please verify your email address before signing in.');
        navigate('/verify-email', { state: { email } });
        return;
      }
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleContinue = async () => {
    setErrorMsg('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      toast.info(
        err instanceof Error
          ? err.message
          : 'Google sign-in requires Supabase OAuth configuration.'
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <h1
        className="font-serif font-bold text-[26px] sm:text-[30px] leading-tight text-center tracking-[-0.01em]"
        style={{ color: '#5F1620' }}
      >
        Welcome Back
      </h1>
      <span
        className="w-8 h-[2px] rounded-full mt-1.5 mb-2"
        style={{ backgroundColor: '#5F1620' }}
      />
      <p
        className="text-[12px] sm:text-[13px] text-center mb-4 px-2"
        style={{ color: '#3A2926' }}
      >
        Sign in to access your independent financial profiles.
      </p>

      <form onSubmit={handleLogin} noValidate className="w-full space-y-2.5">
        {errorMsg && (
          <div
            role="alert"
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-center"
            style={{
              backgroundColor: 'rgba(110, 29, 39, 0.1)',
              border: '1px solid rgba(110, 29, 39, 0.28)',
              color: '#5F1620',
            }}
          >
            {errorMsg}
          </div>
        )}

        {/* Email Field */}
        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="login-email" className="sr-only">
            Email Address
          </label>
          <Mail className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[16px] h-[16px] stroke-[1.8]" />
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={email}
            onKeyDown={preventSpace}
            onChange={(e) => {
              setEmail(stripSpaces(e.target.value));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Email Address"
            className="samridd-auth-field w-full h-[40px] pl-10 pr-3.5 rounded-[10px] text-[13.5px] placeholder:text-[#5C4841]"
          />
        </div>

        {/* Password Field */}
        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="login-password" className="sr-only">
            Password
          </label>
          <Lock className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[16px] h-[16px] stroke-[1.8]" />
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            maxLength={128}
            value={password}
            onKeyDown={preventSpace}
            onChange={(e) => {
              setPassword(stripSpaces(e.target.value));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Password"
            className="samridd-auth-field w-full h-[40px] pl-10 pr-10 rounded-[10px] text-[13.5px] placeholder:text-[#5C4841]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="samridd-auth-eye absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer"
          >
            {showPassword ? (
              <Eye className="w-[16px] h-[16px] stroke-[1.8]" />
            ) : (
              <EyeOff className="w-[16px] h-[16px] stroke-[1.8]" />
            )}
          </button>
        </div>

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            state={email ? { email } : undefined}
            className="samridd-auth-link text-[11.5px] font-semibold hover:underline underline-offset-2"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="samridd-auth-primary-btn w-full h-[42px] rounded-full font-semibold text-[14px] tracking-[0.01em] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
        >
          <LogIn className="w-4 h-4 stroke-[2]" />
          <span>{loading ? 'Signing In...' : 'Sign In'}</span>
          {!loading && <ArrowRight className="samridd-auth-btn-arrow w-4 h-4 stroke-[2]" />}
        </button>

        {/* OR Divider */}
        <div className="flex items-center gap-2.5 pt-0.5">
          <span className="flex-1 h-[1px]" style={{ backgroundColor: '#CEBCAF' }} />
          <span
            className="px-2.5 py-0.5 rounded-full text-[9.5px] font-semibold tracking-wider uppercase"
            style={{ backgroundColor: '#EFE2D7', color: '#6D5B51' }}
          >
            OR
          </span>
          <span className="flex-1 h-[1px]" style={{ backgroundColor: '#CEBCAF' }} />
        </div>

        <button
          type="button"
          onClick={handleGoogleContinue}
          disabled={googleLoading}
          className="samridd-auth-google-btn w-full h-[40px] rounded-full flex items-center justify-center gap-2.5 text-[13px] font-semibold cursor-pointer disabled:opacity-70"
        >
          <GoogleIcon className="samridd-auth-google-icon w-4 h-4" />
          <span>{googleLoading ? 'Connecting...' : 'Continue with Google'}</span>
        </button>

        <p className="pt-1 text-center text-[12px]" style={{ color: '#2D1F1D' }}>
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="samridd-auth-link font-bold underline underline-offset-3">
            Create Account
          </Link>
        </p>
      </form>
    </div>
  );
}
