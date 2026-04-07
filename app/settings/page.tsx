"use client";
import React, { useEffect, useState } from 'react';
import useSettingsStore from '@/store/useSettingsStore';
import { toast } from 'sonner';

import { useAuth } from '@/contexts/AuthContext';
import { GoogleAuthProvider } from "firebase/auth";
import { FiLogOut } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';

export default function SettingsPage() {
    const {
        sleepingHoursStart,
        sleepingHoursEnd,
        gridInterval,
        setSleepingHours,
        setGridInterval,
    } = useSettingsStore();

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
        } finally {
            setIsSigningIn(false);
        }
    };

    const [startHour, setStartHour] = useState(sleepingHoursStart);
    const [endHour, setEndHour] = useState(sleepingHoursEnd);
    const [interval, setIntervalVal] = useState(gridInterval);

    useEffect(() => {
        setStartHour(sleepingHoursStart);
        setEndHour(sleepingHoursEnd);
        setIntervalVal(gridInterval);
    }, [sleepingHoursStart, sleepingHoursEnd, gridInterval]);

    const handleSave = async () => {
        try {
            setSleepingHours(startHour, endHour);
            setGridInterval(interval);
            toast.success('Settings saved successfully');
        } catch (error) {
            toast.error('Failed to save settings');
        }
    };

    return (
        <div className="space-y-6 pb-24 md:pb-8 pt-4 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
            <div className="bg-[#191919] md:border md:border-[#2f2f2f] rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-[#e6e6e6] mb-6">Account Settings</h2>
                {!user ? (
                    <div className="space-y-4 bg-[#252525] p-6 rounded-lg border border-[#3f3f3f]">
                        <p className="text-sm text-[#999999]">Sign in to sync your schedule across devices and view analytics.</p>
                        <button
                            onClick={handleGoogleSignIn}
                            disabled={isSigningIn}
                            className="w-full flex items-center justify-center gap-3 bg-white text-black font-bold py-2.5 px-4 rounded-lg transition-all hover:bg-gray-100 shadow-lg text-sm"
                        >
                            <FcGoogle size={20} />
                            {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 bg-[#252525] p-4 rounded-lg border border-[#2f2f2f]">
                            {user.photoURL ? (
                                <img src={user.photoURL} alt={user.displayName || 'User'} className="w-12 h-12 rounded-full border-2 border-[#3f3f3f]" />
                            ) : (
                                <div className="w-12 h-12 rounded-full bg-[#333] flex items-center justify-center text-[#e6e6e6] text-lg font-bold border-2 border-[#3f3f3f]">
                                    {user.displayName?.[0]?.toUpperCase() || 'U'}
                                </div>
                            )}
                            <div className="flex-1 min-w-0">
                                <p className="text-base font-bold text-[#e6e6e6] truncate">{user.displayName}</p>
                                <p className="text-xs text-[#888] truncate">{user.email}</p>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="w-full flex items-center justify-center gap-2 bg-[#ff5656]/5 text-[#ff5656] hover:bg-[#ff5656]/15 font-bold py-2.5 px-4 rounded-lg transition-all text-sm border border-[#ff5656]/20"
                        >
                            <FiLogOut size={16} />
                            Log out
                        </button>
                    </div>
                )}
            </div>

            <div className="bg-[#191919] md:border md:border-[#2f2f2f] rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-[#e6e6e6] mb-6">Preferences</h2>

                <div className="space-y-8">
                    <div className="space-y-4">
                        <h3 className="text-[11px] font-bold text-[#666] uppercase tracking-widest">Sleeping Hours</h3>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-[#888] uppercase mb-1.5 ml-1">
                                    Wake Up
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        min="0"
                                        max="23"
                                        value={startHour}
                                        onChange={(e) => setStartHour(parseInt(e.target.value) || 0)}
                                        className="w-full bg-[#252525] border border-[#2f2f2f] rounded-lg px-4 py-2.5 text-[#e6e6e6] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
                                    />
                                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-xs text-[#555] font-mono">
                                        :00
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-[#888] uppercase mb-1.5 ml-1">
                                    Go to Sleep
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        min="0"
                                        max="23"
                                        value={endHour}
                                        onChange={(e) => setEndHour(parseInt(e.target.value) || 0)}
                                        className="w-full bg-[#252525] border border-[#2f2f2f] rounded-lg px-4 py-2.5 text-[#e6e6e6] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
                                    />
                                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-xs text-[#555] font-mono">
                                        :00
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-[11px] font-bold text-[#666] uppercase tracking-widest">Grid Density</h3>

                        <div>
                            <div className="flex bg-[#252525] p-1 rounded-xl border border-[#2f2f2f]">
                                {[30, 60].map((val) => (
                                    <button
                                        key={val}
                                        onClick={() => setIntervalVal(val)}
                                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${interval === val
                                            ? 'bg-[#2f2f2f] text-white shadow-lg ring-1 ring-[#3f3f3f]'
                                            : 'text-[#666] hover:text-[#999]'
                                            }`}
                                    >
                                        {val === 30 ? '30 min' : '1 hour'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleSave}
                        className="w-full bg-[#2f2f2f] hover:bg-indigo-600 text-[#e6e6e6] font-bold py-3 px-4 rounded-xl transition-all text-sm border border-[#3f3f3f] shadow-lg"
                    >
                        Apply Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
