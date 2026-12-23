import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, MailCheck, RefreshCw, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { toast } from 'sonner';
import { JourneyStepper } from '../components/JourneyStepper';
import {
  getLocalVerificationToken,
  getPendingVerificationEmail,
  isSupabaseConfigured,
  resendVerificationEmail,
  verifyEmailToken,
} from '../api/authApi';
import { useAuth } from '@/app/providers/AuthProvider';
import { isValidEmail, stripSpaces } from '../utils/validation';

interface LocationState {
  email?: string;
  localToken?: string;
}

export default function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user: currentUser, profiles: currentProfiles, refreshAuth } = useAuth();
  const state = (location.state as LocationState | null) ?? null;

  const [email, setEmail] = useState(
    state?.email ?? getPendingVerificationEmail() ?? currentUser?.email ?? ''
  );
  const [emailInput, setEmailInput] = useState('');
  const [localToken, setLocalToken] = useState<string | null>(state?.localToken ?? null);
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If user is already verified, move them straight forward instead of stranding them here
  useEffect(() => {
    if (currentUser?.emailVerified) {
      if (currentProfiles.length === 0) {
        navigate('/onboarding', { replace: true });
      } else {
        const defaultProfile = currentProfiles.find((p) => p.isDefault) ?? currentProfiles[0];
        navigate(`/p/${defaultProfile?.id ?? 'default'}/home`, { replace: true });
      }
    }
  }, [currentProfiles, currentUser, navigate]);

  useEffect(() => {
    if (!isSupabaseConfigured && email && !localToken) {
      void getLocalVerificationToken(email).then((token) => {
        if (token) setLocalToken(token);
      });
    }
  }, [email, localToken]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleResend = async (targetEmail = email) => {
    const normalized = targetEmail.trim().toLowerCase();
    if (!normalized || !isValidEmail(normalized)) {
      setErrorMsg('Please enter a valid email address to send a verification link.');
      return;
    }
    if (cooldown > 0) return;
    setErrorMsg('');
    setResending(true);
    try {
      const result = await resendVerificationEmail(normalized);
      setEmail(normalized);
      if (result.localVerificationToken) {
        setLocalToken(result.localVerificationToken);
      }
      setCooldown(30);
      toast.success('A fresh verification email link has been issued.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to resend verification email.');
    } finally {
      setResending(false);
    }
  };

  const handleVerifyLocal = async () => {
    if (!localToken) return;
    setErrorMsg('');
    setVerifying(true);
    try {
      await verifyEmailToken(localToken);
      const { profiles } = await refreshAuth();
      toast.success('Email verified! Let’s create your first financial profile.');
      if (profiles.length === 0) {
        navigate('/onboarding', { replace: true });
      } else {
        const defaultProfile = profiles.find((p) => p.isDefault) ?? profiles[0];
        navigate(`/p/${defaultProfile?.id ?? 'default'}/home`, { replace: true });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const handleCheckVerified = async () => {
    setErrorMsg('');
    setVerifying(true);
    try {
      const { user, profiles } = await refreshAuth();
      if (user?.emailVerified) {
        toast.success('Email verified!');
        if (profiles.length === 0) {
          navigate('/onboarding', { replace: true });
        } else {
          const defaultProfile = profiles.find((p) => p.isDefault) ?? profiles[0];
          navigate(`/p/${defaultProfile?.id ?? 'default'}/home`, { replace: true });
        }
      } else {
        setErrorMsg('Your email is not verified yet. Please open the link in your inbox first.');
      }
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center text-center">
      <JourneyStepper currentStep={2} />

      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 shadow-xs"
        style={{ backgroundColor: 'rgba(110, 29, 39, 0.1)', color: '#6E1D27' }}
      >
        <MailCheck className="w-6 h-6 stroke-[1.9]" />
      </div>

      <h1
        className="font-serif font-bold text-[24px] sm:text-[28px] leading-tight tracking-[-0.01em]"
        style={{ color: '#5F1620' }}
      >
        Verify Your Email
      </h1>
      <span
        className="w-8 h-[2px] rounded-full mt-1.5 mb-2"
        style={{ backgroundColor: '#5F1620' }}
      />

      <p className="text-[12px] sm:text-[13px] mb-3 px-1" style={{ color: '#3A2926' }}>
        We&apos;ve sent a verification link to{' '}
        <span className="font-bold" style={{ color: '#5F1620' }}>
          {email || 'your email address'}
        </span>
        . Verify your email to activate your account and create your first financial profile.
      </p>

      {errorMsg && (
        <div
          role="alert"
          className="w-full mb-3 px-3 py-1.5 rounded-lg text-[11px] font-medium"
          style={{
            backgroundColor: 'rgba(110, 29, 39, 0.1)',
            border: '1px solid rgba(110, 29, 39, 0.28)',
            color: '#5F1620',
          }}
        >
          {errorMsg}
        </div>
      )}

      {!isSupabaseConfigured && (
        <div
          className="w-full mb-3 px-3 py-2.5 rounded-xl text-left text-[11px] leading-relaxed"
          style={{
            backgroundColor: '#F3E7DC',
            border: '1px solid #CBB9AC',
            color: '#422F2A',
          }}
        >
          <div className="flex items-start gap-2">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: '#6E1D27' }} />
            <div>
              <p className="font-bold mb-0.5" style={{ color: '#5F1620' }}>
                Local preview mode (no SMTP / .env configured)
              </p>
              <p>
                No real email was dispatched. Click below to simulate opening your verification
                email link and continue to initial profile setup.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="w-full space-y-2.5">
        {!email && (
          <div className="samridd-auth-field-wrap relative">
            <label htmlFor="verify-email-input" className="sr-only">
              Registered Email Address
            </label>
            <Mail className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] stroke-[1.8]" />
            <input
              id="verify-email-input"
              type="email"
              maxLength={254}
              value={emailInput}
              onKeyDown={(e) => {
                if (e.key === ' ') e.preventDefault();
              }}
              onChange={(e) => {
                setEmailInput(stripSpaces(e.target.value));
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Enter your registered email"
              className="samridd-auth-field w-full h-[40px] pl-10 pr-3.5 rounded-[10px] text-[13px] placeholder:text-[#5C4841]"
            />
          </div>
        )}

        {!isSupabaseConfigured && localToken ? (
          <button
            type="button"
            onClick={handleVerifyLocal}
            disabled={verifying}
            className="samridd-auth-primary-btn w-full h-[42px] rounded-full font-semibold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
          >
            <CheckCircle2 className="w-4 h-4 stroke-[2]" />
            <span>{verifying ? 'Verifying...' : 'Verify Email & Continue'}</span>
            {!verifying && <ArrowRight className="samridd-auth-btn-arrow w-4 h-4 stroke-[2]" />}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCheckVerified}
            disabled={verifying}
            className="samridd-auth-primary-btn w-full h-[42px] rounded-full font-semibold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
          >
            <CheckCircle2 className="w-4 h-4 stroke-[2]" />
            <span>{verifying ? 'Checking...' : "I've Verified My Email"}</span>
            {!verifying && <ArrowRight className="samridd-auth-btn-arrow w-4 h-4 stroke-[2]" />}
          </button>
        )}

        <button
          type="button"
          onClick={() => void handleResend(email || emailInput)}
          disabled={(!email && !emailInput) || resending || cooldown > 0}
          className="samridd-auth-google-btn w-full h-[38px] rounded-full text-[12.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
          <span>
            {cooldown > 0
              ? `Resend link in ${cooldown}s`
              : resending
                ? 'Sending...'
                : 'Resend Verification Email'}
          </span>
        </button>

        <div className="pt-1 flex items-center justify-center gap-3 text-[11.5px]" style={{ color: '#4A3833' }}>
          <Link to="/signup" className="samridd-auth-link font-semibold underline underline-offset-2">
            Use another email
          </Link>
          <span aria-hidden="true">&bull;</span>
          <Link to="/login" className="samridd-auth-link font-semibold underline underline-offset-2">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
