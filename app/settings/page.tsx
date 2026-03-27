"use client";
import React, { useEffect, useState } from 'react';
import useSettingsStore from '@/store/useSettingsStore';
import { toast } from 'sonner';

export default function SettingsPage() {
    const { sleepingHoursStart, sleepingHoursEnd, setSleepingHours, syncWithFirestore } = useSettingsStore();

    const [startHour, setStartHour] = useState(sleepingHoursStart);
    const [endHour, setEndHour] = useState(sleepingHoursEnd);

    // Sync state if store updates (e.g., from network/hydration)
    useEffect(() => {
        setStartHour(sleepingHoursStart);
        setEndHour(sleepingHoursEnd);
    }, [sleepingHoursStart, sleepingHoursEnd]);

    const handleSave = async () => {
        try {
            setSleepingHours(startHour, endHour);
            toast.success('Settings saved successfully');
        } catch (error) {
            toast.error('Failed to save settings');
        }
    };

    return (
        <div className="space-y-6 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="bg-[#191919] border border-[#2f2f2f] rounded-lg p-6 max-w-md">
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
