"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { GoogleAuthProvider } from "firebase/auth";
import { toast } from 'sonner';
import { Menu } from '@headlessui/react';
import { FiLogOut, FiCalendar, FiBarChart2, FiSettings } from 'react-icons/fi';
import { FaMoon, FaTags } from 'react-icons/fa';
import { useWeekGrid } from '@/hooks/useWeekGrid';
import ActivityLabelManager from '@/components/ActivityLabelManager';

// Per-route metadata
const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Weekly Schedule',
    subtitle: 'Track your daily activities and maintain your streak.',
  },
  '/analytics': {
    title: 'Analytics',
    subtitle: 'Review your activity patterns and progress over time.',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Configure your preferences and account settings.',
  },
};

const NAV_LINKS = [
  { href: '/', label: 'Schedule', icon: FiCalendar },
  { href: '/analytics', label: 'Analytics', icon: FiBarChart2 },
  { href: '/settings', label: 'Settings', icon: FiSettings },
];

const Navbar: React.FC = () => {
  const { user, logout, signInWithProvider } = useAuth();
  const [isSigningIn, setIsSigningIn] = React.useState(false);
  const [isLabelModalOpen, setIsLabelModalOpen] = React.useState(false);
  const [imgError, setImgError] = React.useState(false);
  const pathname = usePathname();
  const grid = useWeekGrid();

  const meta = PAGE_META[pathname] ?? { title: 'Week Tracker', subtitle: '' };
  const isHomePage = pathname === '/';

  const handleGoogleSignIn = async () => {
    try {
      setIsSigningIn(true);
      const googleProvider = new GoogleAuthProvider();
      await signInWithProvider(googleProvider);
      toast.success('Successfully signed in!');
    } catch (error) {
      toast.error('Failed to sign in');
      console.error(error);
    } finally {
      setIsSigningIn(false);
    }
  };

  const displayName = user?.displayName || 'User';
  const userInitial = displayName[0]?.toUpperCase() || 'U';

  return (
    <header className="bg-[#191919] border-b border-[#2f2f2f] sticky top-0 z-50">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-12">

          {/* ── Left: page title + week controls ── */}
          <div className="flex items-center  sm:w-auto w-full gap-4">
            {/* Page title */}
            <div className="flex flex-col sm:w-auto w-full justify-center">
              <span className="sm:text-sm font-semibold text-[#e6e6e6] leading-tight">
                {meta.title}
              </span>
              {meta.subtitle && (
                <span className="text-[10px] text-[#666] leading-tight hidden md:block">
                  {meta.subtitle}
                </span>
              )}
            </div>

            {/* Divider */}
            <div className="h-4 w-px bg-[#2f2f2f] sm:block hidden" />

            {/* Nav links */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map(({ href, label, icon: Icon }) => {
                if (href === '/analytics' && !user) return null;
                return (
                  <Link
                    key={href}
                    href={href}
                    title={label}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1.5 ${pathname === href
                      ? 'bg-[#2f2f2f] text-[#e6e6e6]'
                      : 'text-[#888] hover:text-[#e6e6e6] hover:bg-[#252525]'
                      }`}
                  >
                    <Icon className="text-sm sm:text-xs" />
                    <span className="hidden md:inline">{label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Week navigation — only on home/schedule page */}
            {isHomePage && (
              <>
                <div className="h-4 w-px bg-[#2f2f2f] hidden sm:block" />
                <div className="flex items-center justify-end sm:w-fit w-full gap-1 sm:gap-2">
                  {!grid.sleepingHoursCollapsed && (
                    <button
                      className="flex items-center gap-1 px-2 py-1 hover:bg-[#252525] rounded transition-colors text-[10px] text-[#999999] hover:text-[#e6e6e6]"
                      onClick={() => grid.setSleepingHoursCollapsed(true)}
                      title="Hide Sleeping"
                    >
                      <FaMoon className="text-[9px]" />
                      <span className="hidden sm:inline">Hide</span>
                    </button>
                  )}

                  <button
                    className="flex items-center gap-1 px-2 py-1 hover:bg-[#252525] rounded transition-colors text-[10px] text-[#999999] hover:text-[#e6e6e6]"
                    onClick={() => setIsLabelModalOpen(true)}
                    title="Labels"
                  >
                    <FaTags className="text-[9px]" />
                    <span className="hidden sm:inline">Labels</span>
                  </button>

                  <div className="flex bg-[#252525] rounded border border-[#3f3f3f] overflow-hidden">
                    <button
                      className="px-2 sm:px-2.5 py-1 text-[#e6e6e6] text-xs font-medium hover:bg-[#333] transition-colors border-r border-[#3f3f3f]"
                      onClick={grid.goToPrevWeek}
                    >
                      &lt;
                    </button>
                    <button
                      className="px-2 sm:px-2.5 py-1 text-[#e6e6e6] text-[10px] sm:text-xs font-medium hover:bg-[#333] transition-colors"
                      onClick={grid.goToToday}
                    >
                      Today
                    </button>
                    <button
                      className="px-2 sm:px-2.5 py-1 text-[#e6e6e6] text-xs font-medium hover:bg-[#333] transition-colors border-l border-[#3f3f3f]"
                      onClick={grid.goToNextWeek}
                    >
                      &gt;
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* ── Right: auth ── */}
          <div className="hidden md:flex items-center">
            {!user ? (
              <button
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="text-xs font-medium text-[#e6e6e6] hover:bg-[#2f2f2f] px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
              >
                {isSigningIn ? 'Signing in…' : 'Sign in'}
              </button>
            ) : (
              <Menu as="div" className="relative">
                <Menu.Button className="flex items-center focus:outline-none focus:ring-2 focus:ring-[#4f4f4f] rounded-full p-0.5 border border-transparent hover:border-[#2f2f2f] transition-all">
                  {user.photoURL && !imgError ? (
                    <img
                      src={user.photoURL}
                      alt={displayName}
                      width={26}
                      height={26}
                      className="rounded-full object-cover"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <div className="w-[26px] h-[26px] rounded-full bg-[#2f2f2f] flex items-center justify-center text-[#e6e6e6] text-xs font-medium border border-[#3f3f3f]">
                      {userInitial}
                    </div>
                  )}
                </Menu.Button>

                <Menu.Items className="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-[#252525] border border-[#2f2f2f] shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-[100]">
                  <div className="px-4 py-3 border-b border-[#2f2f2f]">
                    <p className="sm:text-sm text-[11px] leading-5 font-medium text-[#e6e6e6] truncate">
                      {displayName}
                    </p>
                    {user.email && (
                      <p className="sm:text-xs text-[10px] leading-5 text-[#999999] truncate">
                        {user.email}
                      </p>
                    )}
                  </div>
                  <div className="p-1">
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={logout}
                          className={`${active ? 'bg-[#2f2f2f] text-[#e6e6e6]' : 'text-[#cccccc]'
                            } group flex w-full items-center rounded-md px-2 py-2 text-sm transition-colors`}
                        >
                          <FiLogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                          Log out
                        </button>
                      )}
                    </Menu.Item>
                  </div>
                </Menu.Items>
              </Menu>
            )}
          </div>

        </div>
      </div>
      <ActivityLabelManager isOpen={isLabelModalOpen} onClose={() => setIsLabelModalOpen(false)} />
    </header>
  );
};

export default Navbar;
