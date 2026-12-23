import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, Check, UserPlus, ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { GoogleIcon } from '../components/GoogleIcon';
import { JourneyStepper } from '../components/JourneyStepper';
import { signInWithGoogle, signUpWithEmail } from '../api/authApi';
import { checkPasswordRules, isValidEmail, isValidFullName, stripSpaces } from '../utils/validation';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const navigate = useNavigate();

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

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isValidFullName(fullName)) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!email) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (/\s/.test(email) || /\s/.test(password) || /\s/.test(confirmPassword)) {
      setErrorMsg('Spaces are not allowed in email or password.');
      return;
    }

    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMsg('Please create a password.');
      return;
    }

    if (!passwordChecks.isValid) {
      setErrorMsg('Password needs 5+ characters, 2 numbers, and 1 special character.');
      return;
    }

    if (!confirmPassword || password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please confirm your password.');
      return;
    }

    if (!consent) {
      setErrorMsg('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }

    setLoading(true);
    try {
      const result = await signUpWithEmail({
        fullName,
        email,
        password,
        termsAccepted: consent,
      });

      if (result.needsVerification) {
        toast.success('Account created! Please verify your email to continue.');
        navigate('/verify-email', {
          state: {
            email: result.user.email,
            localToken: result.localVerificationToken,
          },
        });
      } else {
        toast.success('Account created! Let’s set up your first financial profile.');
        navigate('/onboarding', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create account right now.');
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
      <JourneyStepper currentStep={1} />

      {/* Title & Accent Underline */}
      <h1
        className="font-serif font-bold text-[24px] sm:text-[28px] leading-tight text-center tracking-[-0.01em]"
        style={{ color: '#5F1620' }}
      >
        Create Account
      </h1>
      <span
        className="w-8 h-[2px] rounded-full mt-1 mb-1.5"
        style={{ backgroundColor: '#5F1620' }}
      />
      <p
        className="text-[11.5px] sm:text-[12.5px] text-center mb-3 px-2"
        style={{ color: '#3A2926' }}
      >
        Join SAMRIDD and start your smarter financial journey.
      </p>

      {/* Form Container */}
      <form onSubmit={handleSignup} noValidate className="w-full space-y-2">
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

        {/* Full Name Field */}
        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="signup-fullname" className="sr-only">
            Full Name
          </label>
          <User className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] stroke-[1.8]" />
          <input
            id="signup-fullname"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Full Name"
            className="samridd-auth-field w-full h-[38px] pl-10 pr-3.5 rounded-[10px] text-[13px] placeholder:text-[#5C4841]"
          />
        </div>

        {/* Email Field */}
        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="signup-email" className="sr-only">
            Email Address
          </label>
          <Mail className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] stroke-[1.8]" />
          <input
            id="signup-email"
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
            className="samridd-auth-field w-full h-[38px] pl-10 pr-3.5 rounded-[10px] text-[13px] placeholder:text-[#5C4841]"
          />
        </div>

        {/* Password Field */}
        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="signup-password" className="sr-only">
            Password (min 5 characters)
          </label>
          <Lock className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] stroke-[1.8]" />
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            maxLength={128}
            value={password}
            onKeyDown={preventSpace}
            onChange={(e) => {
              setPassword(stripSpaces(e.target.value));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Password (min 5 characters)"
            className="samridd-auth-field w-full h-[38px] pl-10 pr-9 rounded-[10px] text-[13px] placeholder:text-[#5C4841]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="samridd-auth-eye absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer"
          >
            {showPassword ? (
              <Eye className="w-[15px] h-[15px] stroke-[1.8]" />
            ) : (
              <EyeOff className="w-[15px] h-[15px] stroke-[1.8]" />
            )}
          </button>
        </div>

        {/* Confirm Password Field */}
        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="signup-confirm-password" className="sr-only">
            Confirm Password
          </label>
          <ShieldCheck className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] stroke-[1.8]" />
          <input
            id="signup-confirm-password"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            maxLength={128}
            value={confirmPassword}
            onKeyDown={preventSpace}
            onChange={(e) => {
              setConfirmPassword(stripSpaces(e.target.value));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Confirm Password"
            className="samridd-auth-field w-full h-[38px] pl-10 pr-9 rounded-[10px] text-[13px] placeholder:text-[#5C4841]"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            className="samridd-auth-eye absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer"
          >
            {showConfirmPassword ? (
              <Eye className="w-[15px] h-[15px] stroke-[1.8]" />
            ) : (
              <EyeOff className="w-[15px] h-[15px] stroke-[1.8]" />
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
              <div className="inline-flex items-center gap-1 text-[9.5px] sm:text-[10px] whitespace-nowrap">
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
        <div className="samridd-auth-checkbox-label flex items-start sm:items-center justify-center gap-2 pt-0.5">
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
            className="text-[11px] leading-snug cursor-pointer"
            style={{ color: '#2F211F' }}
          >
            I agree to the{' '}
            <Link
              to="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="samridd-auth-link font-bold underline underline-offset-2"
            >
              Terms of Service
            </Link>{' '}
            and acknowledge the{' '}
            <Link
              to="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="samridd-auth-link font-bold underline underline-offset-2"
            >
              Privacy Policy
            </Link>
            .
          </label>
        </div>

        {/* Primary CTA Pill Button */}
        <button
          type="submit"
          disabled={loading}
          className="samridd-auth-primary-btn w-full h-[40px] sm:h-[42px] rounded-full font-semibold text-[13.5px] tracking-[0.01em] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
        >
          <UserPlus className="w-4 h-4 stroke-[2]" />
          <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
          {!loading && <ArrowRight className="samridd-auth-btn-arrow w-4 h-4 stroke-[2]" />}
        </button>

        {/* OR Divider */}
        <div className="flex items-center gap-2.5">
          <span className="flex-1 h-[1px]" style={{ backgroundColor: '#CEBCAF' }} />
          <span
            className="px-2.5 py-0.5 rounded-full text-[9.5px] font-semibold tracking-wider uppercase"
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
          disabled={googleLoading}
          className="samridd-auth-google-btn w-full h-[38px] sm:h-[40px] rounded-full flex items-center justify-center gap-2.5 text-[13px] font-semibold cursor-pointer disabled:opacity-70"
        >
          <GoogleIcon className="samridd-auth-google-icon w-4 h-4" />
          <span>{googleLoading ? 'Connecting...' : 'Continue with Google'}</span>
        </button>

        {/* Sign In Link */}
        <p className="pt-0.5 text-center text-[11.5px] sm:text-[12px]" style={{ color: '#2D1F1D' }}>
          Already have an account?{' '}
          <Link to="/login" className="samridd-auth-link font-bold underline underline-offset-3">
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}
