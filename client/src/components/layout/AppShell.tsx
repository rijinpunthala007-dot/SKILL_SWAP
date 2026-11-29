import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SkillSwapLogo } from '../SkillSwapLogo';
import {
  Home,
  Users,
  MessageSquare,
  Bell,
  User,
  LogOut,
  ChevronRight,
  Trophy,
  BarChart3,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { requestsApi } from '../../services/api.service';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard', icon: Home, label: 'Dashboard' },
  { to: '/discover', icon: Users, label: 'Discover' },
  { to: '/requests', icon: Bell, label: 'Requests' },
  { to: '/chats', icon: MessageSquare, label: 'Messages' },
  { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/profile', icon: User, label: 'Profile' },
];

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: incomingData } = useQuery({
    queryKey: ['requests', 'incoming'],
    queryFn: () => requestsApi.getIncoming(),
    refetchInterval: 30000,
  });

  const pendingCount =
    incomingData?.data?.data?.filter((r) => r.status === 'pending').length ?? 0;

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-neutral-50 text-neutral-300 max-w-full">
      {/* Mobile & Tablet Top Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-75">
        <Link to="/dashboard">
          <SkillSwapLogo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Open navigation menu"
          className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-neutral-50 border border-neutral-75 hover:border-neutral-100 transition-colors duration-150"
        >
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              loading="lazy"
              decoding="async"
              className="w-6 h-6 rounded-full object-cover"
            />
          ) : (
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white bg-[#16302B]">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          )}
          <span className="text-xs font-medium text-neutral-400 pr-1">
            {user?.name?.split(' ')[0]}
          </span>
        </button>
      </header>

      {/* Mobile Dropdown / Slide-out Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-neutral-500/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-64 h-full bg-white border-l border-neutral-75 p-4 flex flex-col justify-between shadow-dropdown">
            <div>
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-neutral-75">
                <span className="font-heading text-sm font-semibold text-neutral-500">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="text-neutral-200 hover:text-neutral-400 p-1 transition-colors duration-150"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map(({ to, icon: Icon, label }) => {
                  const isActive =
                    location.pathname === to || location.pathname.startsWith(to + '/');
                  return (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={clsx(
                        isActive
                          ? 'bg-[#16302B] text-white font-semibold shadow-sm'
                          : 'text-[#4A544F] hover:bg-[#F5F4F0] hover:text-[#14231D]',
                        'flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm transition-colors duration-150'
                      )}
                    >
                      <Icon className={clsx('w-4 h-4', isActive ? 'text-white' : 'text-[#4A544F]')} />
                      <span>{label}</span>
                      {label === 'Requests' && pendingCount > 0 && (
                        <span
                          className={clsx(
                            'ml-auto px-2 min-w-[20px] h-5 rounded-full font-mono tabular-nums text-xs flex items-center justify-center font-semibold',
                            isActive
                              ? 'bg-white text-[#16302B]'
                              : 'bg-[#EBF2EF] text-[#16302B] border border-[#C2D6CE]'
                          )}
                        >
                          {pendingCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="btn-danger w-full py-2.5 text-sm"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 bg-white border-r border-[#E5E4DF]">
        <div className="px-5 py-4 border-b border-[#E5E4DF]">
          <SkillSwapLogo showSubtext />
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-hide">
          <p className="section-label px-3.5 mb-2">Workspace</p>
          {navItems.map(({ to, icon: Icon, label }) => {
            const isActive =
              location.pathname === to || location.pathname.startsWith(to + '/');
            return (
              <Link
                key={to}
                to={to}
                className={clsx(
                  isActive
                    ? 'bg-[#16302B] text-white font-semibold shadow-sm'
                    : 'text-[#4A544F] hover:bg-[#F5F4F0] hover:text-[#14231D]',
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-full transition-colors duration-150 relative group'
                )}
              >
                <Icon
                  className={clsx(
                    'w-4 h-4 flex-shrink-0',
                    isActive ? 'text-white' : 'text-[#4A544F] group-hover:text-[#14231D]'
                  )}
                />
                <span className="flex-1 text-sm">{label}</span>

                {label === 'Requests' && pendingCount > 0 && (
                  <span
                    className={clsx(
                      'px-2 min-w-[20px] h-5 rounded-full font-mono tabular-nums text-xs flex items-center justify-center font-semibold flex-shrink-0',
                      isActive
                        ? 'bg-white text-[#16302B]'
                        : 'bg-[#EBF2EF] text-[#16302B] border border-[#C2D6CE]'
                    )}
                  >
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </span>
                )}

                {isActive && <ChevronRight className="w-3.5 h-3.5 text-white flex-shrink-0" />}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="px-3 py-4 border-t border-[#E5E4DF]">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl mb-2 bg-[#F5F4F0] border border-[#E5E4DF]">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                loading="lazy"
                decoding="async"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-white flex-shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white bg-[#16302B] ring-2 ring-white flex-shrink-0">
                {user?.name?.[0]?.toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#14231D] truncate">{user?.name}</p>
              <p className="text-xs text-[#757D78] truncate">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-3 px-3.5 py-2 rounded-full w-full text-sm font-medium text-[#757D78] hover:bg-[#FFEBE6] hover:text-[#DE350B] transition-colors duration-150"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden flex bg-white border-t border-neutral-75 pb-safe">
        {navItems.slice(0, 4).map(({ to, icon: Icon, label }) => {
          const isActive =
            location.pathname === to ||
            (location.pathname.startsWith(to + '/') && to !== '/dashboard');
          return (
            <Link
              key={to}
              to={to}
              className={clsx(
                'flex-1 flex flex-col items-center justify-center min-h-[44px] py-2 gap-1 transition-colors duration-150',
                isActive ? 'text-[#16302B] font-semibold' : 'text-neutral-200 hover:text-neutral-400'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={clsx(
            'flex-1 flex flex-col items-center justify-center min-h-[44px] py-2 gap-1 transition-colors duration-150',
            mobileMenuOpen ? 'text-[#16302B] font-semibold' : 'text-neutral-200 hover:text-neutral-400'
          )}
        >
          <Menu className="w-5 h-5" />
          <span className="text-xs font-medium">More</span>
        </button>
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        <div className="flex-1 overflow-y-auto pt-14 pb-16 lg:pt-0 lg:pb-0">{children}</div>
      </main>
    </div>
  );
}
