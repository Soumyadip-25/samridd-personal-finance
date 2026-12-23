import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet, Home, Laptop, Briefcase, ArrowRight, Check, FileText, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { JourneyStepper } from '../components/JourneyStepper';
import { createFinancialProfile } from '../api/authApi';
import { useAuth } from '@/app/providers/AuthProvider';
import type { FinancialProfileType } from '../types';

const PROFILE_TYPES: Array<{
  type: FinancialProfileType;
  label: string;
  defaultName: string;
  icon: typeof Wallet;
}> = [
  { type: 'personal', label: 'Personal', defaultName: 'Personal Finance', icon: Wallet },
  { type: 'family', label: 'Family', defaultName: 'Family Household', icon: Home },
  { type: 'freelance', label: 'Freelance', defaultName: 'Freelance Studio', icon: Laptop },
  { type: 'business', label: 'Business', defaultName: 'Business Ledger', icon: Briefcase },
];

const ACCENT_COLORS = ['#6E1D27', '#15803D', '#1D4ED8', '#B45309', '#6D28D9'];

export default function OnboardingPage() {
  const { user, profiles, refreshAuth } = useAuth();
  const navigate = useNavigate();

  const isFirstProfile = profiles.length === 0;
  const defaultExistingProfile = profiles.find((p) => p.isDefault) ?? profiles[0];

  const [profileType, setProfileType] = useState<FinancialProfileType>('personal');
  const [name, setName] = useState(isFirstProfile ? 'Personal Finance' : '');
  const [nameTouched, setNameTouched] = useState(!isFirstProfile);
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#6E1D27');
  const [financialYearStart, setFinancialYearStart] = useState<1 | 4>(4);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const firstName = user?.fullName.split(' ')[0] ?? 'there';

  const handleSelectType = (selected: (typeof PROFILE_TYPES)[number]) => {
    setProfileType(selected.type);
    if (!nameTouched) {
      setName(selected.defaultName);
    }
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      navigate('/login', { replace: true });
      return;
    }

    const trimmedName = name.trim();
    if (trimmedName.length < 1 || trimmedName.length > 60) {
      setErrorMsg('Please enter a profile name (1–60 characters).');
      return;
    }

    setLoading(true);
    try {
      const profile = await createFinancialProfile(user.id, {
        name: trimmedName,
        ...(description.trim() ? { description: description.trim() } : {}),
        profileType,
        color,
        financialYearStart,
        isDefault: isFirstProfile,
      });

      await refreshAuth();
      toast.success(`${profile.name} is ready!`);
      navigate(`/p/${profile.id}/home`, { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create financial profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {isFirstProfile && <JourneyStepper currentStep={3} />}

      <h1
        className="font-serif font-bold text-[22px] sm:text-[26px] leading-tight text-center tracking-[-0.01em]"
        style={{ color: '#5F1620' }}
      >
        {isFirstProfile ? 'First Financial Profile' : 'New Financial Profile'}
      </h1>
      <span
        className="w-8 h-[2px] rounded-full mt-1 mb-1.5"
        style={{ backgroundColor: '#5F1620' }}
      />
      <p
        className="text-[11.5px] sm:text-[12.5px] text-center mb-3 px-1"
        style={{ color: '#3A2926' }}
      >
        {isFirstProfile ? (
          <>
            Welcome, <span className="font-bold">{firstName}</span>! Create your first isolated INR
            (&#8377;) ledger to open your workspace.
          </>
        ) : (
          'Add another independent INR (₹) workspace with its own categories and ledger.'
        )}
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

        {/* Profile Type Selector */}
        <div className="grid grid-cols-4 gap-1.5">
          {PROFILE_TYPES.map((item) => {
            const Icon = item.icon;
            const active = profileType === item.type;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => handleSelectType(item)}
                className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl border transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? '#6E1D27' : 'rgba(252, 246, 240, 0.9)',
                  borderColor: active ? '#6E1D27' : '#CBB9AC',
                  color: active ? '#FFFFFF' : '#4A3833',
                }}
              >
                <Icon className="w-4 h-4 stroke-[1.9]" />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Profile Name */}
        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="profile-name" className="sr-only">
            Profile Name
          </label>
          <Tag className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] stroke-[1.8]" />
          <input
            id="profile-name"
            type="text"
            maxLength={60}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNameTouched(true);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Profile Name (e.g., Personal Finance)"
            className="samridd-auth-field w-full h-[38px] pl-10 pr-3.5 rounded-[10px] text-[13px] placeholder:text-[#5C4841]"
          />
        </div>

        {/* Optional Description */}
        <div className="samridd-auth-field-wrap relative">
          <label htmlFor="profile-desc" className="sr-only">
            Description (optional)
          </label>
          <FileText className="samridd-auth-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] stroke-[1.8]" />
          <input
            id="profile-desc"
            type="text"
            maxLength={200}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            className="samridd-auth-field w-full h-[38px] pl-10 pr-3.5 rounded-[10px] text-[13px] placeholder:text-[#5C4841]"
          />
        </div>

        {/* Accent Color & Financial Year Row */}
        <div
          className="flex items-center justify-between gap-2 rounded-xl px-3 py-2"
          style={{ backgroundColor: '#F1E5DB' }}
        >
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold mr-1" style={{ color: '#4A3833' }}>
              Color
            </span>
            {ACCENT_COLORS.map((swatch) => {
              const selected = color === swatch;
              return (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label={`Select color ${swatch}`}
                  className="w-5 h-5 rounded-full flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                  style={{
                    backgroundColor: swatch,
                    boxShadow: selected ? '0 0 0 2px #FAF0E8, 0 0 0 3.5px #2A1E1B' : 'none',
                  }}
                >
                  {selected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            {([
              { value: 4, label: 'Apr–Mar' },
              { value: 1, label: 'Jan–Dec' },
            ] as const).map((fy) => {
              const selected = financialYearStart === fy.value;
              return (
                <button
                  key={fy.value}
                  type="button"
                  onClick={() => setFinancialYearStart(fy.value)}
                  className="px-2 py-1 rounded-full text-[10px] font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: selected ? '#6E1D27' : 'rgba(255,255,255,0.6)',
                    color: selected ? '#FFFFFF' : '#4A3833',
                  }}
                >
                  {fy.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="samridd-auth-primary-btn w-full h-[42px] rounded-full font-semibold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 mt-1"
        >
          <span>
            {loading
              ? 'Creating Profile...'
              : isFirstProfile
                ? 'Open Home Workspace'
                : 'Create Profile'}
          </span>
          {!loading && <ArrowRight className="samridd-auth-btn-arrow w-4 h-4 stroke-[2]" />}
        </button>

        {!isFirstProfile && defaultExistingProfile && (
          <p className="pt-0.5 text-center text-[11.5px]" style={{ color: '#4A3833' }}>
            <Link
              to={`/p/${defaultExistingProfile.id}/home`}
              className="samridd-auth-link font-semibold underline underline-offset-2"
            >
              Cancel and return to {defaultExistingProfile.name}
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
