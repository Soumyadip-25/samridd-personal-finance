import { Outlet, Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import logoBurgundy from '@/assets/logo.png';

export function AuthLayout() {
  const location = useLocation();
  const { profiles } = useAuth();

  const defaultProfile = profiles.find((p) => p.isDefault) ?? profiles[0];
  let backTo = '/';
  if (location.pathname === '/onboarding' && defaultProfile) {
    backTo = `/p/${defaultProfile.id}/home`;
  } else if (
    location.pathname === '/forgot-password' ||
    location.pathname === '/reset-password' ||
    location.pathname === '/verify-email'
  ) {
    backTo = '/login';
  }
  return (
    <div
      className="relative min-h-screen w-full flex items-center justify-center p-3 sm:p-5 overflow-x-hidden"
      style={{
        background: 'linear-gradient(135deg, #EAD8CB 0%, #F4E8DF 48%, #E7D5C8 100%)',
      }}
    >
      {/* Ambient Sunlit Botanical Leaf Shadows on Outer Backdrop */}
      <svg
        className="pointer-events-none select-none fixed top-0 left-0 w-[220px] sm:w-[340px] h-[240px] sm:h-[360px] opacity-75 z-0"
        viewBox="0 0 380 400"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <filter id="auth-leaf-blur-l" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <g filter="url(#auth-leaf-blur-l)" fill="#8B6F5F" fillOpacity="0.45">
          <path d="M-20 40 C 30 35, 85 15, 130 -15 C 95 45, 55 85, -20 90 Z" />
          <path d="M-30 120 C 25 110, 88 92, 148 52 C 110 125, 58 165, -25 170 Z" />
          <path d="M-20 205 C 22 195, 72 178, 118 145 C 88 205, 42 238, -20 242 Z" />
          <path d="M-10 275 C 15 268, 46 258, 76 238 C 56 278, 25 300, -10 305 Z" />
        </g>
      </svg>

      <svg
        className="pointer-events-none select-none fixed top-0 right-0 w-[200px] sm:w-[300px] h-[240px] sm:h-[340px] opacity-65 z-0"
        viewBox="0 0 340 380"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <filter id="auth-leaf-blur-r" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <g filter="url(#auth-leaf-blur-r)" fill="#8B6F5F" fillOpacity="0.4">
          <path d="M360 10 C 305 20, 250 48, 210 92 C 255 100, 315 80, 360 55 Z" />
          <path d="M360 95 C 310 112, 260 145, 222 198 C 272 198, 322 172, 360 140 Z" />
          <path d="M350 185 C 315 198, 282 224, 255 268 C 292 264, 330 242, 355 215 Z" />
        </g>
      </svg>

      {/* Main Centered Compact Card */}
      <div
        className="relative z-10 w-full max-w-[490px] rounded-[22px] overflow-hidden px-5 pt-5 pb-5 sm:px-8 sm:pt-5 sm:pb-6 transition-shadow duration-300"
        style={{
          background: 'linear-gradient(180deg, #FDF6F0 0%, #FAF0E8 52%, #F9EFE7 100%)',
          border: '2px solid rgba(255, 255, 255, 0.92)',
          boxShadow: '0 22px 54px -14px rgba(92, 38, 38, 0.24)',
          color: '#2A1E1B',
        }}
      >
        {/* Top-Left Layered Organic Corner Waves */}
        <svg
          className="pointer-events-none select-none absolute top-0 left-0 w-[145px] h-[115px] sm:w-[170px] sm:h-[135px] z-0"
          viewBox="0 0 275 225"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 0 H218 C178 36, 128 60, 82 86 C 42 108, 18 148, 0 198 Z"
            fill="#EED2C2"
            fillOpacity="0.9"
          />
          <path
            d="M0 0 H172 C138 30, 96 54, 58 76 C 28 93, 12 124, 0 162 Z"
            fill="#C99F8C"
            fillOpacity="0.95"
          />
          <path
            d="M0 0 H136 C112 34, 82 54, 48 68 C 24 78, 10 96, 0 122 Z"
            fill="#6E1D27"
          />
        </svg>

        {/* Back Navigation Link inside Top-Left Burgundy Wave */}
        <Link
          to={backTo}
          className="samridd-auth-back absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-full text-[12.5px] font-medium"
        >
          <ArrowLeft className="samridd-auth-back-icon w-3.5 h-3.5 stroke-[2]" />
          <span>Back</span>
        </Link>

        {/* Bottom-Right Layered Organic Corner Waves */}
        <svg
          className="pointer-events-none select-none absolute bottom-0 right-0 w-[135px] h-[105px] sm:w-[165px] sm:h-[125px] z-0"
          viewBox="0 0 260 205"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M260 205 H108 C144 176, 178 148, 210 118 C 232 97, 248 70, 260 32 Z"
            fill="#E6C3AF"
            fillOpacity="0.9"
          />
          <path
            d="M260 205 H142 C170 180, 198 158, 224 134 C 240 118, 252 96, 260 66 Z"
            fill="#BC907C"
            fillOpacity="0.95"
          />
          <path
            d="M260 205 H176 C198 184, 218 168, 236 150 C 248 138, 256 122, 260 100 Z"
            fill="#6E1D27"
          />
        </svg>

        {/* Card Content */}
        <div className="relative z-10 flex flex-col items-center">
          {/* Brand Logo + Tagline */}
          <Link to="/" className="flex flex-col items-center group mb-2.5">
            <img
              src={logoBurgundy}
              alt="SAMRIDD"
              className="h-[52px] sm:h-[58px] w-auto object-contain transition-transform duration-200 group-hover:scale-[1.04]"
            />
            <div className="flex items-center gap-2 mt-1">
              <span
                className="w-6 h-[1px]"
                style={{ backgroundColor: 'rgba(110, 29, 39, 0.7)' }}
              />
              <span
                className="text-[9.5px] font-medium tracking-[0.22em] uppercase whitespace-nowrap"
                style={{ color: '#4E1B22' }}
              >
                PLAN &bull; TRACK &bull; GROW
              </span>
              <span
                className="w-6 h-[1px]"
                style={{ backgroundColor: 'rgba(110, 29, 39, 0.7)' }}
              />
            </div>
          </Link>

          {/* Page Outlet */}
            <div className="w-full max-w-[390px] mx-auto">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
      );
}
