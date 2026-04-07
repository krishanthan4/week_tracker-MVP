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
            console.error(error);
        } finally {
            setIsSigningIn(false);
        }
    };

    const [startHour, setStartHour] = useState(sleepingHoursStart);
    const [endHour, setEndHour] = useState(sleepingHoursEnd);
    const [interval, setIntervalVal] = useState(gridInterval);

    // Sync state if store updates (e.g., from network/hydration)
    useEffect(() => {
        setStartHour(sleepingHoursStart);
        setHourEnd(sleepingHoursEnd);
        setIntervalVal(gridInterval);
    }, [sleepingHoursStart, sleepingHoursEnd, gridInterval]);

    const setHourEnd = (val: number) => setEndHour(val); // helper for naming collision if needed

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
        <div className="md:space-y-6 max-w-7xl py-2">
            <div className="bg-[#191919] md:border md:border-[#2f2f2f] rounded-lg p-4 max-w-3xl mx-auto">
                <h2 className="text-xl font-bold text-[#e6e6e6] mb-4">Account</h2>
                {!user ? (
                    <div className="space-y-4">
                        <p className="text-xs text-[#999999]">Sign in to sync your schedule across devices and view analytics.</p>
                        <button
                            onClick={handleGoogleSignIn}
                            disabled={isSigningIn}
                            className="w-full flex items-center justify-center gap-2 bg-white text-black font-medium py-2 px-4 rounded transition-colors text-sm"
                        >
                            <FcGoogle size={18} />
                            {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            {user.photoURL ? (
                                <img src={user.photoURL} alt={user.displayName || 'User'} className="w-10 h-10 rounded-full" />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-[#2f2f2f] flex items-center justify-center text-[#e6e6e6] text-sm font-medium border border-[#3f3f3f]">
                                    {user.displayName?.[0]?.toUpperCase() || 'U'}
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-[#e6e6e6]">{user.displayName}</p>
                                <p className="text-xs text-[#999999]">{user.email}</p>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="w-full flex items-center justify-center gap-2 bg-[#ff5656]/10 text-[#ff5656] hover:bg-[#ff5656]/20 font-medium py-2 px-4 rounded transition-colors text-sm border border-[#ff5656]/20"
                        >
                            <FiLogOut size={16} />
                            Log out
                        </button>
                    </div>
                )}
            </div>

            <div className="bg-[#191919] md:border md:border-[#2f2f2f] rounded-lg p-4 max-w-3xl mx-auto">
                <h2 className="text-xl font-bold text-[#e6e6e6] mb-6">Settings</h2>

                <div className="space-y-6">
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-[#c0c0c0] uppercase tracking-wider">Schedule Preferences</h3>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-[#888] mb-1">
                                    Sleeping Start Time (Hour)
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        min="0"
                                        max="23"
                                        value={startHour}
                                        onChange={(e) => setStartHour(parseInt(e.target.value) || 0)}
                                        className="w-full bg-[#252525] border border-[#3f3f3f] rounded-md px-3 py-2 text-[#e6e6e6] text-sm focus:outline-none focus:border-[#4f4f4f] transition-colors"
                                    />
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-xs text-[#666]">
                                        :00
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-[#888] mb-1">
                                    Sleeping End Time (Hour)
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        min="0"
                                        max="23"
                                        value={endHour}
                                        onChange={(e) => setEndHour(parseInt(e.target.value) || 0)}
                                        className="w-full bg-[#252525] border border-[#3f3f3f] rounded-md px-3 py-2 text-[#e6e6e6] text-sm focus:outline-none focus:border-[#4f4f4f] transition-colors"
                                    />
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-xs text-[#666]">
                                        :00
                                    </div>
                                </div>
                            </div>
                        </div>

                        <p className="text-[10px] text-[#666]">
                            Use 24-hour format (0-23). For example, 22 for 10 PM.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-[#c0c0c0] uppercase tracking-wider">Grid Layout</h3>

                        <div>
                            <label className="block text-xs font-medium text-[#888] mb-2">
                                Time Slot Interval
                            </label>
                            <div className="flex gap-2">
                                {[30, 60].map((val) => (
                                    <button
                                        key={val}
                                        onClick={() => setIntervalVal(val)}
                                        className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors border ${interval === val
                                            ? 'bg-[#2f2f2f] text-[#e6e6e6] border-[#4f4f4f]'
                                            : 'text-[#888] border-[#3f3f3f] hover:bg-[#252525]'
                                            }`}
                                    >
                                        {val === 30 ? '30 Minutes' : '1 Hour'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleSave}
                        className="w-full bg-[#2f2f2f] hover:bg-[#3f3f3f] text-[#e6e6e6] font-medium py-2 px-4 rounded-md transition-colors text-sm border border-[#3f3f3f]"
                    >
                        Save Settings
                    </button>
                </div>
            </div>
        </div>
    );
}
