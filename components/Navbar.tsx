"use client";
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { GoogleAuthProvider } from "firebase/auth";
import { toast } from 'sonner';
import { Menu } from '@headlessui/react';
import { FiLogOut } from 'react-icons/fi';

const Navbar: React.FC = () => {
  const { user, logout, signInWithProvider } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);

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
    <header className="bg-[#191919] border-b border-[#2f2f2f] sticky top-0 z-10 transition-colors duration-200">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-sm text-[#e6e6e6] tracking-wide">
              Week Tracker
            </span>
          </div>
          
          <div className="flex items-center">
            {!user ? (
              <button
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="text-sm font-medium text-[#e6e6e6] hover:bg-[#2f2f2f] px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
              >
                {isSigningIn ? 'Signing in...' : 'Sign in'}
              </button>
            ) : (
              <Menu as="div" className="relative">
                <Menu.Button className="flex items-center focus:outline-none focus:ring-2 focus:ring-[#4f4f4f] rounded-full p-0.5 mt-1 border border-transparent hover:border-[#2f2f2f] transition-all">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={displayName}
                      width={28}
                      height={28}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#2f2f2f] flex items-center justify-center text-[#e6e6e6] text-xs font-medium">
                      {userInitial}
                    </div>
                  )}
                </Menu.Button>
                
                <Menu.Items className="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-[#252525] border border-[#2f2f2f] shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-20">
                  <div className="px-4 py-3 border-b border-[#2f2f2f]">
                    <p className="text-sm leading-5 font-medium text-[#e6e6e6] truncate">
                      {displayName}
                    </p>
                    {user.email && (
                      <p className="text-xs leading-5 text-[#999999] truncate">
                        {user.email}
                      </p>
                    )}
                  </div>
                  <div className="p-1">
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={logout}
                          className={`${
                            active ? 'bg-[#2f2f2f] text-[#e6e6e6]' : 'text-[#cccccc]'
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
    </header>
  );
};

export default Navbar;
