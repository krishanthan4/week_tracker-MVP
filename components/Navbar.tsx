"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { GoogleAuthProvider } from "firebase/auth";
import { toast } from 'sonner';
import { useWeekNavigation } from '@/hooks/weekGrid/useWeekNavigation';
import ActivityLabelManager from '@/components/ActivityLabelManager';
import { PAGE_META, NAV_LINKS } from '@/lib/constants/navigation';
import { WeekControls } from './Navbar/WeekControls';
import { UserMenu } from './Navbar/UserMenu';
import useGridStore from '@/store/useGridStore';

const Navbar: React.FC = () => {
  const { user, logout, signInWithProvider } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);
  const pathname = usePathname();
  const nav = useWeekNavigation();

  // We still need sleeping hours state for the toggle
  const { sleepingHoursCollapsed, setSleepingHoursCollapsed } = useGridStore();

  const meta = PAGE_META[pathname] ?? { title: 'Week Tracker', subtitle: '' };
  const isHomePage = pathname === '/';

  const handleGoogleSignIn = async () => {
    try {
      setIsSigningIn(true);
      await signInWithProvider(new GoogleAuthProvider());
      toast.success('Successfully signed in!');
    } catch (error) {
      toast.error('Failed to sign in');
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <header className="bg-[#191919]/90 backdrop-blur-md border-b border-[#2f2f2f] sticky top-0 z-50">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 md:h-12">

          {/* ── Left: title + controls ── */}
          <div className="flex items-center sm:w-auto w-full gap-4 overflow-hidden">
            <div className="flex flex-col sm:w-auto w-fit justify-center whitespace-nowrap overflow-hidden shrink-0">
              <span className="text-xs sm:text-sm font-semibold text-[#e6e6e6] leading-tight truncate">
                {meta.title}
              </span>
              {meta.subtitle && (
                <span className="text-[10px] text-[#666] leading-tight hidden xl:block truncate">
                  {meta.subtitle}
                </span>
              )}
            </div>

            <div className="h-4 w-px bg-[#2f2f2f] sm:block hidden shrink-0" />

            <nav className="hidden md:flex items-center gap-1 shrink-0">
              {NAV_LINKS.map(({ href, label, icon: Icon, authRequired }) => {
                if (authRequired && !user) return null;
                const isActive = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    title={label}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-2 ${isActive ? 'bg-[#2f2f2f] text-[#e6e6e6]' : 'text-[#888] hover:text-[#e6e6e6] hover:bg-[#252525]'}`}
                  >
                    <Icon className="text-sm" />
                    <span className="hidden lg:inline">{label}</span>
                  </Link>
                );
              })}
            </nav>

            {isHomePage && (
              <>
                <div className="h-4 w-px bg-[#2f2f2f] hidden sm:block shrink-0" />
                <WeekControls
                  sleepingHoursCollapsed={sleepingHoursCollapsed}
                  setSleepingHoursCollapsed={setSleepingHoursCollapsed}
                  onLabelsOpen={() => setIsLabelModalOpen(true)}
                  onPrevWeek={nav.goToPrevWeek}
                  onToday={nav.goToToday}
                  onNextWeek={nav.goToNextWeek}
                />
              </>
            )}
          </div>

          {/* ── Right: Auth ── */}
          <div className="hidden md:flex items-center shrink-0">
            {!user ? (
              <button
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="text-xs font-semibold text-[#e6e6e6] bg-[#2f2f2f] hover:bg-[#3f3f3f] px-3.5 py-1.5 rounded-md transition-all border border-[#3f3f3f] disabled:opacity-50 shadow-sm"
              >
                {isSigningIn ? 'Signing in…' : 'Sign in'}
              </button>
            ) : (
              <UserMenu user={user} onLogout={logout} />
            )}
          </div>

        </div>
      </div>
      <ActivityLabelManager isOpen={isLabelModalOpen} onClose={() => setIsLabelModalOpen(false)} />
    </header>
  );
};

export default Navbar;
