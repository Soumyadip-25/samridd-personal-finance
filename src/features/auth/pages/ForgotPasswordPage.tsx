import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, ArrowRight, KeyRound, MailCheck, Info } from 'lucide-react';
import { toast } from 'sonner';
import { isSupabaseConfigured, requestPasswordReset } from '../api/authApi';
import { isValidEmail, stripSpaces } from '../utils/validation';

export default function ForgotPasswordPage() {
  const location = useLocation();
  const initialEmail = (location.state as { email?: string } | null)?.email ?? '';
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [localResetToken, setLocalResetToken] = useState<string | null>(null);

  const preventSpace = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }

    if (/\s/.test(email) || !isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address without spaces.');
      return;
    }

    setLoading(true);
    try {
      const result = await requestPasswordReset(email);
      setSentTo(result.email);
      setLocalResetToken(result.localResetToken ?? null);
      toast.success('If an account exists for that email, a reset link has been sent.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process recovery request.');
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return (
      <div className="w-full flex flex-col items-center text-center">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
          style={{ backgroundColor: 'rgba(110, 29, 39, 0.1)', color: '#6E1D27' }}
        >
          <MailCheck className="w-6 h-6 stroke-[1.9]" />
        </div>
        <h1
          className="font-serif font-bold text-[24px] sm:text-[28px] leading-tight"
          style={{ color: '#5F1620' }}
        >
          Check Your Inbox
        </h1>
        <span
          className="w-8 h-[2px] rounded-full mt-1.5 mb-2"
          style={{ backgroundColor: '#5F1620' }}
        />
        <p className="text-[12px] sm:text-[13px] mb-3 px-1" style={{ color: '#3A2926' }}>
          If an account exists for <span className="font-bold">{sentTo}</span>, we&apos;ve sent
          instructions to reset your password.
        </p>

        {!isSupabaseConfigured && localResetToken && (
          <div
            className="w-full mb-3 px-3 py-2.5 rounded-xl text-left text-[11px]"
            style={{
              backgroundColor: '#F3E7DC',
              border: '1px solid #CBB9AC',
              color: '#422F2A',
            }}
          >
            <div className="flex items-start gap-2">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: '#6E1D27' }} />
              <div>
                <p className="font-bold mb-1" style={{ color: '#5F1620' }}>
                  Local preview mode (no SMTP configured)
                </p>
                <Link
                  to={`/reset-password?token=${encodeURIComponent(localResetToken)}`}
                  className="samridd-auth-link font-bold underline underline-offset-2"
                >
                  Open password reset link &rarr;
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="w-full space-y-2.5">
          <Link
            to="/login"
            className="samridd-auth-primary-btn w-full h-[40px] rounded-full text-[13.5px] font-semibold flex items-center justify-center gap-2"
          >
            <span>Return to Sign In</span>
            <ArrowRight className="samridd-auth-btn-arrow w-4 h-4 stroke-[2]" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              setLocalResetToken(null);
            }}
            className="samridd-auth-link text-[12px] font-semibold underline underline-offset-2 cursor-pointer"
          >
            Try a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center mb-2.5"
        style={{ backgroundColor: 'rgba(110, 29, 39, 0.1)', color: '#6E1D27' }}
      >
        <KeyRound className="w-5 h-5 stroke-[1.9]" />
      </div>

      <h1
        className="font-serif font-bold text-[24px] sm:text-[28px] leading-tight text-center tracking-[-0.01em]"
        style={{ color: '#5F1620' }}
      >
        Forgot Password?
      </h1>
      <span
        className="w-8 h-[2px] rounded-full mt-1.5 mb-2"
        style={{ backgroundColor: '#5F1620' }}
      />
      <p
        className="text-[12px] sm:text-[13px] text-center mb-4 px-2"
        style={{ color: '#3A2926' }}
      >
        Enter your verified email address and we&apos;ll send a secure recovery link.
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
          <label htmlFor="forgot-email" className="sr-only">
            Email Address
          </label>
          <Mail className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[16px] h-[16px] stroke-[1.8]" />
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={email}
            onKeyDown={preventSpace}
            onChange={(e) => {
              setEmail(stripSpaces(e.target.value));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Registered Email Address"
            className="samridd-auth-field w-full h-[40px] pl-10 pr-3.5 rounded-[10px] text-[13.5px] placeholder:text-[#5C4841]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="samridd-auth-primary-btn w-full h-[42px] rounded-full font-semibold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
        >
          <span>{loading ? 'Sending Link...' : 'Send Recovery Link'}</span>
          {!loading && <ArrowRight className="samridd-auth-btn-arrow w-4 h-4 stroke-[2]" />}
        </button>

        <p className="pt-1 text-center text-[12px]" style={{ color: '#2D1F1D' }}>
          Remember your password?{' '}
          <Link to="/login" className="samridd-auth-link font-bold underline underline-offset-3">
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}
