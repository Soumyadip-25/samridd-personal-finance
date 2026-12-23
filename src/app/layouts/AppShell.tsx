import { useEffect, useRef, useState } from 'react';
import { Navigate, Outlet, NavLink, useLocation, useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useAuth } from '@/app/providers/AuthProvider';
import { SamriddLogoCream } from '@/features/landing/components/SamriddLogoCream';
import { getFinancialYear, getTodayIST } from '@/lib/dates';
import { toast } from 'sonner';
import {
  Home,
  BarChart3,
  PieChart,
  ArrowLeftRight,
  LayoutGrid,
  FileText,
  Wand2,
  Settings,
  User,
  ChevronDown,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Plus,
  Calendar,
} from 'lucide-react';

export function AppShell() {
  const { profileId } = useParams<{ profileId: string }>();
  const location = useLocation();
  const { resolvedTheme, setTheme } = useTheme();
  const { user, profiles, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileDropdownOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileDropdownOpen]);

  const defaultProfile = profiles.find((p) => p.isDefault) ?? profiles[0];
  const matchedProfile = profileId ? profiles.find((p) => p.id === profileId) : undefined;
  const activeProfile = matchedProfile ?? defaultProfile;
  const activeProfileId = activeProfile?.id ?? 'default';

  // Keep URL and active profile strictly synchronized for /p/:profileId/* routes
  if (profileId && !matchedProfile && defaultProfile && location.pathname.startsWith('/p/')) {
    return <Navigate to={`/p/${defaultProfile.id}/home`} replace />;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out safely.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Unable to sign out right now.');
    }
  };

  // The 8 Canonical Sidebar Navigation Tabs matching user reference
  const navItems = [
    { name: 'Home', path: `/p/${activeProfileId}/home`, icon: Home },
    { name: 'Income', path: `/p/${activeProfileId}/income`, icon: BarChart3 },
    { name: 'Budget', path: `/p/${activeProfileId}/budget`, icon: PieChart },
    { name: 'Transactions', path: `/p/${activeProfileId}/transactions`, icon: ArrowLeftRight },
    { name: 'Categories', path: `/p/${activeProfileId}/categories`, icon: LayoutGrid },
    { name: 'Reports', path: `/p/${activeProfileId}/reports`, icon: FileText },
    { name: 'Moments', path: `/p/${activeProfileId}/moments`, icon: Wand2 },
    { name: 'Settings', path: `/settings/profiles`, icon: Settings },
  ];

  const fy = getFinancialYear(getTodayIST(), activeProfile?.financialYearStart ?? 4);

  return (
    <div className="min-h-screen flex samridd-workspace-bg">
      {/* Desktop Sidebar — Rich Deep Burgundy Gradient */}
      <aside
        className="hidden md:flex flex-col w-64 min-h-screen sticky top-0 h-screen select-none shrink-0 justify-between shadow-2xl"
        style={{
          background: 'linear-gradient(180deg, #74222D 0%, #5D1821 60%, #4A1118 100%)',
          borderRight: '1px solid rgba(232, 220, 198, 0.16)',
          color: '#E8DCC6',
        }}
      >
        <div className="overflow-y-auto">
          {/* Top Header: Cream Lotus Logo & SAMRIDD Title */}
          <div className="pt-6 pb-2">
            <SamriddLogoCream size="md" />
          </div>

          {/* Delicate Divider Line */}
          <div
            className="w-4/5 mx-auto h-[1px] my-4"
            style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(232,220,198,0.4) 50%, transparent 100%)' }}
          />

          {/* Primary Navigation Tabs */}
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-[14px] font-medium ${
                      isActive ? 'samridd-nav-item-active font-semibold' : 'samridd-nav-item'
                    }`
                  }
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Divider & Profiles Switcher */}
        <div className="px-3 pb-5 pt-2">
          <div
            className="w-4/5 mx-auto h-[1px] mb-3.5"
            style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(232,220,198,0.35) 50%, transparent 100%)' }}
          />

          <div className="relative" ref={dropdownRef}>
            {/* Profiles Dropdown Popup Menu */}
            {profileDropdownOpen && (
              <div
                className="absolute bottom-full left-0 right-0 mb-2.5 rounded-2xl p-2.5 shadow-2xl space-y-1.5 z-50 text-xs"
                style={{
                  backgroundColor: '#56151D',
                  border: '1px solid rgba(232, 220, 198, 0.3)',
                }}
              >
                <div className="px-2.5 py-1 text-[10px] font-cinzel font-bold text-[#E8DCC6]/80 uppercase tracking-wider">
                  Switch Workspace
                </div>

                {profiles.map((profile) => {
                  const isSelected = profile.id === activeProfileId;
                  return (
                    <button
                      key={profile.id}
                      onClick={() => {
                        navigate(`/p/${profile.id}/home`);
                        setProfileDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white/15 text-white font-semibold'
                          : 'text-[#E8DCC6] hover:bg-white/10'
                      }`}
                    >
                      <span className="truncate pr-2">{profile.name}</span>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/40"
                        style={{ backgroundColor: profile.color }}
                      />
                    </button>
                  );
                })}

                <div
                  className="pt-1.5 space-y-1"
                  style={{ borderTop: '1px solid rgba(232, 220, 198, 0.2)' }}
                >
                  <button
                    onClick={() => {
                      navigate('/onboarding');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[#E8DCC6] hover:bg-white/10 font-medium transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Profile</span>
                  </button>

                  <button
                    onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                    className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[#E8DCC6] hover:bg-white/10 font-medium transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      {resolvedTheme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                      <span>Theme</span>
                    </span>
                    <span className="text-[10px] opacity-75 uppercase">{resolvedTheme}</span>
                  </button>

                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      void handleSignOut();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[#F7C7CB] hover:bg-white/10 font-medium transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}

            {/* Profiles Main Trigger Button */}
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-2xl transition-colors group cursor-pointer hover:bg-white/10"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)' }}
              aria-label="Profile menu"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center shadow-xs shrink-0"
                  style={{ backgroundColor: '#E8DCC6', color: '#6E1D27' }}
                >
                  <User className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div className="min-w-0 text-left">
                  <span className="block truncate font-semibold text-[13px] text-[#FAF3EA] group-hover:text-white transition-colors">
                    {activeProfile?.name ?? 'Profiles'}
                  </span>
                  {user && (
                    <span className="block truncate text-[10.5px] text-[#E8DCC6]/75">
                      {user.fullName}
                    </span>
                  )}
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#E8DCC6]/80 transition-transform duration-200 shrink-0 ${
                  profileDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Top Context Bar */}
        <header
          className="hidden md:flex items-center justify-between px-6 lg:px-8 h-14 sticky top-0 z-30 backdrop-blur-md"
          style={{
            backgroundColor: 'rgba(253, 248, 242, 0.82)',
            borderBottom: '1px solid #E5D6C7',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold"
              style={{
                backgroundColor: '#FFFDF9',
                border: '1px solid #DFCFC0',
                color: '#4A2528',
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: activeProfile?.color ?? '#6E1D27' }}
              />
              <span className="truncate max-w-[180px]">{activeProfile?.name ?? 'Primary Profile'}</span>
            </span>
            <span
              className="inline-flex items-center gap-1.5 text-[12px] font-medium"
              style={{ color: '#735E53' }}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{fy.fyLabel}</span>
            </span>
            <span className="samridd-pill-chip text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full">
              INR (&#8377;) &middot; Preview data
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate(`/p/${activeProfileId}/transactions`)}
              className="samridd-btn-secondary px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer"
            >
              View Ledger
            </button>
            <button
              type="button"
              onClick={() => toast.info('Transaction entry modal will connect in the Ledger phase.')}
              className="samridd-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Quick Add</span>
            </button>
          </div>
        </header>

        {/* Mobile Top Header */}
        <header
          className="md:hidden flex items-center justify-between p-4 sticky top-0 z-40 shadow-md"
          style={{
            background: 'linear-gradient(90deg, #74222D 0%, #5B1720 100%)',
            color: '#E8DCC6',
            borderBottom: '1px solid rgba(232, 220, 198, 0.2)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <SamriddLogoCream size="sm" />
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-[#E8DCC6] hover:bg-white/10"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#722F37] border-b border-[#B7A89A]/30 p-4 space-y-1.5 shadow-xl">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-[#E8DCC6] hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}

            <div className="border-t border-[#B7A89A]/30 pt-3 mt-2 space-y-1.5">
              <div className="px-4 text-[10px] font-cinzel font-bold text-[#E8DCC6]/80 uppercase tracking-wider">
                Workspaces {user ? `· ${user.fullName}` : ''}
              </div>
              {profiles.map((profile) => {
                const isSelected = profile.id === activeProfileId;
                return (
                  <button
                    key={profile.id}
                    onClick={() => {
                      navigate(`/p/${profile.id}/home`);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2 rounded-xl text-sm ${
                      isSelected
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-[#E8DCC6] hover:bg-white/10'
                    }`}
                  >
                    <span className="truncate pr-2">{profile.name}</span>
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: profile.color }}
                    />
                  </button>
                );
              })}

              <button
                onClick={() => {
                  navigate('/onboarding');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm text-[#E8DCC6] hover:bg-white/10 font-medium"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Profile</span>
              </button>

              <button
                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                className="w-full flex items-center justify-between px-4 py-2 rounded-xl text-sm text-[#E8DCC6] hover:bg-white/10 font-medium"
              >
                <span className="flex items-center gap-3">
                  {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span>Toggle Theme</span>
                </span>
                <span className="text-[10px] opacity-70 uppercase">{resolvedTheme}</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  void handleSignOut();
                }}
                className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm text-[#E8DCC6] hover:bg-white/10 font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-20 md:pb-8">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation Bar (Deep Burgundy #722F37 & Mocha Cream #E8DCC6) */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-[#B7A89A]/30 bg-[#722F37]/98 backdrop-blur-md z-40 flex items-center justify-around py-2">
          {navItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 text-[10px] font-bold p-1 ${
                    isActive ? 'text-white' : 'text-[#E8DCC6]/70'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center gap-1 text-[10px] font-bold p-1 text-[#E8DCC6]/70"
          >
            <Menu className="w-5 h-5" />
            <span>More</span>
          </button>
        </div>
      </div>
    </div>
  );
}
