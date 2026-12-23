import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Check, UserPlus, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

function GoogleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const hasMinLength = password.length >= 5;
  const hasTwoNumbers = (password.match(/\d/g) ?? []).length >= 2;
  const hasSpecialChar = /[^A-Za-z0-9\s]/.test(password);
  const isPasswordValid = hasMinLength && hasTwoNumbers && hasSpecialChar;

  const requirements = [
    { label: '≥ 5 characters', met: hasMinLength },
    { label: 'Min 2 numbers', met: hasTwoNumbers },
    { label: '1 special char', met: hasSpecialChar },
  ];

  const preventSpace = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (/\s/.test(email) || /\s/.test(password)) {
      setErrorMsg('Spaces are not allowed in email or password.');
      return;
    }

    if (!isPasswordValid) {
      setErrorMsg('Password needs 5+ characters, 2 numbers, and 1 special character.');
      return;
    }

    if (!consent) {
      setErrorMsg('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigate('/p/default/home');
    }, 400);
  };

  const handleGoogleContinue = () => {
    toast.info('Google sign-in will be available once Supabase OAuth is configured.');
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Title & Accent Underline */}
      <h1
        className="font-serif font-bold text-[26px] sm:text-[30px] leading-tight text-center tracking-[-0.01em]"
        style={{ color: '#5F1620' }}
      >
        Create Account
      </h1>
      <span
        className="w-8 h-[2px] rounded-full mt-1.5 mb-2"
        style={{ backgroundColor: '#5F1620' }}
      />
      <p
        className="text-[12px] sm:text-[13px] text-center mb-4 px-2"
        style={{ color: '#3A2926' }}
      >
        Join SAMRIDD and start your smarter financial journey.
      </p>

      {/* Form Container */}
      <form onSubmit={handleSignup} className="w-full space-y-2.5">
        {errorMsg && (
          <div
            role="alert"
            className="px-3 py-1.5 rounded-lg text-[11.5px] font-medium text-center"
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
          <label htmlFor="signup-email" className="sr-only">
            Email Address
          </label>
          <Mail className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[16px] h-[16px] stroke-[1.8]" />
          <input
            id="signup-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onKeyDown={preventSpace}
            onChange={(e) => {
              setEmail(e.target.value.replace(/\s+/g, ''));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Email Address"
            className="samridd-auth-field w-full h-[40px] sm:h-[42px] pl-10 pr-3.5 rounded-[10px] text-[13.5px] placeholder:text-[#5C4841]"
          />
        </div>

        {/* Password Field */}
        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="signup-password" className="sr-only">
            Password (min 5 characters)
          </label>
          <Lock className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[16px] h-[16px] stroke-[1.8]" />
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            required
            minLength={5}
            autoComplete="new-password"
            value={password}
            onKeyDown={preventSpace}
            onChange={(e) => {
              setPassword(e.target.value.replace(/\s+/g, ''));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Password (min 5 characters)"
            className="samridd-auth-field w-full h-[40px] sm:h-[42px] pl-10 pr-10 rounded-[10px] text-[13.5px] placeholder:text-[#5C4841]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="samridd-auth-eye absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full cursor-pointer"
          >
            {showPassword ? (
              <Eye className="w-[16px] h-[16px] stroke-[1.8]" />
            ) : (
              <EyeOff className="w-[16px] h-[16px] stroke-[1.8]" />
            )}
          </button>
        </div>

        {/* Password Requirements Pill Bar */}
        <div
          className="samridd-auth-req-bar flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-between gap-y-1 gap-x-2 sm:gap-x-0 rounded-2xl sm:rounded-full px-2.5 py-1.5"
          aria-live="polite"
        >
          {requirements.map((req, index) => (
            <React.Fragment key={req.label}>
              {index > 0 && (
                <span
                  className="hidden sm:block h-3 w-[1px] shrink-0"
                  style={{ backgroundColor: '#CBB9AC' }}
                  aria-hidden="true"
                />
              )}
              <div className="inline-flex items-center gap-1 text-[10px] sm:text-[10.5px] whitespace-nowrap">
                <span
                  className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full transition-all duration-200"
                  style={{
                    backgroundColor: req.met ? '#6E1D27' : '#8F766C',
                    color: req.met ? '#FFFFFF' : '#FAF0E8',
                    transform: req.met ? 'scale(1.06)' : 'scale(1)',
                  }}
                >
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
                <span
                  className="transition-colors duration-200"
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

        {/* Terms & Privacy Consent */}
        <div className="samridd-auth-checkbox-label flex items-start sm:items-center justify-center gap-2 pt-1 pb-0.5">
          <label
            htmlFor="terms-consent"
            className="relative flex items-center cursor-pointer shrink-0 mt-0.5 sm:mt-0"
          >
            <input
              type="checkbox"
              id="terms-consent"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                if (errorMsg) setErrorMsg('');
              }}
              className="peer sr-only"
            />
            <span
              className="samridd-auth-checkbox-box w-4 h-4 rounded-[4px] flex items-center justify-center transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#6E1D27]/40"
              style={{
                backgroundColor: consent ? '#6E1D27' : '#FCF6F0',
                border: consent ? '1px solid #6E1D27' : '1px solid #8E7A6E',
              }}
            >
              {consent && <Check className="w-3 h-3 text-white stroke-[3]" />}
            </span>
          </label>
          <label
            htmlFor="terms-consent"
            className="text-[11px] sm:text-[11.5px] leading-snug cursor-pointer"
            style={{ color: '#2F211F' }}
          >
            I agree to the{' '}
            <Link to="/terms" className="samridd-auth-link font-bold underline underline-offset-2">
              Terms of Service
            </Link>{' '}
            and acknowledge the{' '}
            <Link to="/privacy" className="samridd-auth-link font-bold underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </label>
        </div>

        {/* Primary CTA Pill Button */}
        <button
          type="submit"
          disabled={loading}
          className="samridd-auth-primary-btn w-full h-[42px] sm:h-[44px] rounded-full font-semibold text-[14px] tracking-[0.01em] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
        >
          <UserPlus className="w-4 h-4 stroke-[2]" />
          <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
          {!loading && <ArrowRight className="samridd-auth-btn-arrow w-4 h-4 stroke-[2]" />}
        </button>

        {/* OR Divider */}
        <div className="flex items-center gap-2.5 pt-0.5">
          <span className="flex-1 h-[1px]" style={{ backgroundColor: '#CEBCAF' }} />
          <span
            className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase"
            style={{ backgroundColor: '#EFE2D7', color: '#6D5B51' }}
          >
            OR
          </span>
          <span className="flex-1 h-[1px]" style={{ backgroundColor: '#CEBCAF' }} />
        </div>

        {/* Continue with Google Pill Button */}
        <button
          type="button"
          onClick={handleGoogleContinue}
          className="samridd-auth-google-btn w-full h-[40px] sm:h-[42px] rounded-full flex items-center justify-center gap-2.5 text-[13.5px] font-semibold cursor-pointer"
        >
          <GoogleIcon className="samridd-auth-google-icon w-4 h-4" />
          <span>Continue with Google</span>
        </button>

        {/* Sign In Link */}
        <p className="pt-1 text-center text-[12px] sm:text-[12.5px]" style={{ color: '#2D1F1D' }}>
          Already have an account?{' '}
          <Link to="/login" className="samridd-auth-link font-bold underline underline-offset-3">
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}
