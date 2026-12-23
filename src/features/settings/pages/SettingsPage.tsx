import { Link } from 'react-router-dom';
import { Shield, User, Database, Sliders, Plus, CheckCircle2, Mail } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';

export default function SettingsPage() {
  const { user, profiles } = useAuth();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-bold text-[28px] sm:text-[32px] leading-tight" style={{ color: '#5F1620' }}>
            Settings &amp; Preferences
          </h1>
          <p className="text-[13px] mt-1" style={{ color: '#6E5A50' }}>
            Manage your account, financial workspaces, and DPDP-aligned data rights
          </p>
        </div>
        <Link
          to="/onboarding"
          className="samridd-btn-primary px-5 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Profile</span>
        </Link>
      </div>

      {/* Real Account Summary */}
      {user && (
        <section className="samridd-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#6E1D27', color: '#FAF3EA' }}
            >
              <User className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[17px] font-serif font-bold" style={{ color: '#5F1620' }}>
                {user.fullName}
              </div>
              <div className="text-[12.5px] inline-flex items-center gap-1.5 mt-0.5" style={{ color: '#6E5A50' }}>
                <Mail className="w-3.5 h-3.5" />
                <span>{user.email}</span>
              </div>
            </div>
          </div>
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-bold self-start sm:self-center"
            style={{ backgroundColor: 'rgba(21,128,61,0.12)', color: '#15803D' }}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {user.emailVerified ? 'Email Verified' : 'Verification Pending'}
          </span>
        </section>
      )}

      {/* Real Financial Profiles List */}
      <section className="samridd-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-[19px]" style={{ color: '#5F1620' }}>
              Your Financial Profiles
            </h2>
            <p className="text-[12px]" style={{ color: '#756056' }}>
              Each profile maintains its own isolated ledger, budgets, and categories
            </p>
          </div>
          <span className="samridd-pill-chip px-2.5 py-0.5 rounded-full text-[11px] font-bold">
            {profiles.length} active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {profiles.map((profile) => (
            <Link
              key={profile.id}
              to={`/p/${profile.id}/home`}
              className="rounded-xl p-4 flex items-center justify-between gap-3 transition-all hover:-translate-y-0.5"
              style={{
                backgroundColor: '#F5ECE2',
                border: '1px solid #DFCCB8',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: profile.color }}
                />
                <div className="min-w-0">
                  <div className="text-[14px] font-bold truncate" style={{ color: '#2A1E1B' }}>
                    {profile.name}
                  </div>
                  <div className="text-[11px] capitalize" style={{ color: '#786459' }}>
                    {profile.profileType} &middot; {profile.financialYearStart === 4 ? 'Apr–Mar FY' : 'Jan–Dec'}
                  </div>
                </div>
              </div>
              {profile.isDefault && (
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                  style={{ backgroundColor: '#6E1D27', color: '#FFFFFF' }}
                >
                  Default
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Preference & Security Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-center gap-2.5 mb-2 font-bold text-[14px]" style={{ color: '#5F1620' }}>
            <span className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(110,29,39,0.1)' }}>
              <Sliders className="w-4 h-4" />
            </span>
            <span>Regional Preferences</span>
          </div>
          <p className="text-[12px] leading-relaxed" style={{ color: '#6E5A50' }}>
            Indian Rupee (&#8377;) formatting with en-IN grouping and April–March financial year default.
          </p>
        </div>

        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-center gap-2.5 mb-2 font-bold text-[14px]" style={{ color: '#5F1620' }}>
            <span className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(21,128,61,0.12)', color: '#15803D' }}>
              <Shield className="w-4 h-4" />
            </span>
            <span>Security &amp; Sessions</span>
          </div>
          <p className="text-[12px] leading-relaxed" style={{ color: '#6E5A50' }}>
            Row-level isolation, email verification enforcement, and password recovery safeguards.
          </p>
        </div>

        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-center gap-2.5 mb-2 font-bold text-[14px]" style={{ color: '#5F1620' }}>
            <span className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(180,83,9,0.12)', color: '#B45309' }}>
              <Database className="w-4 h-4" />
            </span>
            <span>Data Rights (DPDP)</span>
          </div>
          <p className="text-[12px] leading-relaxed" style={{ color: '#6E5A50' }}>
            Export all personal records (JSON/CSV) or request full account deletion once live storage is enabled.
          </p>
        </div>
      </div>
    </div>
  );
}
