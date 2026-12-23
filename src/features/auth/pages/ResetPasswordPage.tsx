import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, ShieldCheck, Eye, EyeOff, Check, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { updateAccountPassword } from '../api/authApi';
import { useAuth } from '@/app/providers/AuthProvider';
import { checkPasswordRules, stripSpaces } from '../utils/validation';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshAuth } = useAuth();
  const localToken = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const passwordChecks = checkPasswordRules(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const requirements = [
    { label: '≥ 5 chars', met: passwordChecks.hasMinLength },
    { label: 'Min 2 nos', met: passwordChecks.hasTwoNumbers },
    { label: '1 special', met: passwordChecks.hasSpecialChar },
    { label: 'Match', met: passwordsMatch },
  ];

  const preventSpace = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (/\s/.test(password) || /\s/.test(confirmPassword)) {
      setErrorMsg('Spaces are not allowed in passwords.');
      return;
    }

    if (!passwordChecks.isValid) {
      setErrorMsg('Password needs 5+ characters, 2 numbers, and 1 special character.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await updateAccountPassword(password, localToken);
      const { profiles } = await refreshAuth();
      toast.success('Password updated successfully!');
      if (profiles.length === 0) {
        navigate('/onboarding', { replace: true });
      } else {
        const defaultProfile = profiles.find((p) => p.isDefault) ?? profiles[0];
        navigate(`/p/${defaultProfile?.id ?? 'default'}/home`, { replace: true });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <h1
        className="font-serif font-bold text-[24px] sm:text-[28px] leading-tight text-center tracking-[-0.01em]"
        style={{ color: '#5F1620' }}
      >
        Reset Password
      </h1>
      <span
        className="w-8 h-[2px] rounded-full mt-1.5 mb-2"
        style={{ backgroundColor: '#5F1620' }}
      />
      <p
        className="text-[12px] sm:text-[13px] text-center mb-4 px-2"
        style={{ color: '#3A2926' }}
      >
        Choose a strong new password for your SAMRIDD account.
      </p>

      <form onSubmit={handleSubmit} noValidate className="w-full space-y-2.5">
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

        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="reset-password" className="sr-only">
            New Password
          </label>
          <Lock className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] stroke-[1.8]" />
          <input
            id="reset-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onKeyDown={preventSpace}
            onChange={(e) => {
              setPassword(stripSpaces(e.target.value));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="New Password"
            className="samridd-auth-field w-full h-[40px] pl-10 pr-9 rounded-[10px] text-[13px] placeholder:text-[#5C4841]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="samridd-auth-eye absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer"
          >
            {showPassword ? <Eye className="w-[15px] h-[15px]" /> : <EyeOff className="w-[15px] h-[15px]" />}
          </button>
        </div>

        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="reset-confirm-password" className="sr-only">
            Confirm New Password
          </label>
          <ShieldCheck className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] stroke-[1.8]" />
          <input
            id="reset-confirm-password"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onKeyDown={preventSpace}
            onChange={(e) => {
              setConfirmPassword(stripSpaces(e.target.value));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Confirm New Password"
            className="samridd-auth-field w-full h-[40px] pl-10 pr-9 rounded-[10px] text-[13px] placeholder:text-[#5C4841]"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            className="samridd-auth-eye absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer"
          >
            {showConfirmPassword ? (
              <Eye className="w-[15px] h-[15px]" />
            ) : (
              <EyeOff className="w-[15px] h-[15px]" />
            )}
          </button>
        </div>

        <div className="samridd-auth-req-bar flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-between gap-y-1 gap-x-2 sm:gap-x-0 rounded-2xl sm:rounded-full px-2.5 py-1.5">
          {requirements.map((req, index) => (
            <React.Fragment key={req.label}>
              {index > 0 && (
                <span
                  className="hidden sm:block h-3 w-[1px] shrink-0"
                  style={{ backgroundColor: '#CBB9AC' }}
                  aria-hidden="true"
                />
              )}
              <div className="inline-flex items-center gap-1 text-[9.5px] sm:text-[10px] whitespace-nowrap">
                <span
                  className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full transition-colors"
                  style={{
                    backgroundColor: req.met ? '#6E1D27' : '#8F766C',
                    color: req.met ? '#FFFFFF' : '#FAF0E8',
                  }}
                >
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
                <span
                  style={{
                    color: req.met ? '#2A1D1B' : '#3D2E2A',
                    fontWeight: req.met ? 600 : 400,
                  }}
                >
                  {req.label}
                </span>
              </div>
            </React.Fragment>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="samridd-auth-primary-btn w-full h-[42px] rounded-full font-semibold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
        >
          <span>{loading ? 'Updating...' : 'Update Password'}</span>
          {!loading && <ArrowRight className="samridd-auth-btn-arrow w-4 h-4 stroke-[2]" />}
        </button>

        <p className="pt-1 text-center text-[12px]" style={{ color: '#2D1F1D' }}>
          <Link to="/login" className="samridd-auth-link font-bold underline underline-offset-3">
            Back to Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}
