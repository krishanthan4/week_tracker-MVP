'use client';

import React from 'react';
import { FaMoon, FaTags } from 'react-icons/fa';

interface WeekControlsProps {
    sleepingHoursCollapsed: boolean;
    setSleepingHoursCollapsed: (collapsed: boolean) => void;
    onLabelsOpen: () => void;
    onPrevWeek: () => void;
    onToday: () => void;
    onNextWeek: () => void;
}

export const WeekControls: React.FC<WeekControlsProps> = ({
    sleepingHoursCollapsed,
    setSleepingHoursCollapsed,
    onLabelsOpen,
    onPrevWeek,
    onToday,
    onNextWeek
}) => {
    return (
        <div className="flex items-center justify-end sm:w-fit w-full gap-1 sm:gap-2">
            {!sleepingHoursCollapsed && (
                <button
                    className="flex items-center gap-1 px-2 py-1 hover:bg-[#252525] rounded transition-colors text-[10px] text-[#999999] hover:text-[#e6e6e6]"
                    onClick={() => setSleepingHoursCollapsed(true)}
                    title="Hide Sleeping"
                >
                    <FaMoon className="text-[9px]" />
                    <span className="hidden sm:inline">Hide</span>
                </button>
            )}

            <button
                className="flex items-center gap-1 px-2 py-1 hover:bg-[#252525] rounded transition-colors text-[10px] text-[#999999] hover:text-[#e6e6e6]"
                onClick={onLabelsOpen}
                title="Labels"
            >
                <FaTags className="text-[9px]" />
                <span className="hidden sm:inline">Labels</span>
            </button>

            <div className="flex bg-[#252525] rounded border border-[#3f3f3f] overflow-hidden shadow-sm">
                <button
                    className="px-2 sm:px-2.5 py-1 text-[#e6e6e6] text-xs font-medium hover:bg-[#333] transition-colors border-r border-[#3f3f3f]"
                    onClick={onPrevWeek}
                >
                    &lt;
                </button>
                <button
                    className="px-2 sm:px-2.5 py-1 text-[#e6e6e6] text-[10px] sm:text-xs font-medium hover:bg-[#333] transition-colors"
                    onClick={onToday}
                >
                    Today
                </button>
                <button
                    className="px-2 sm:px-2.5 py-1 text-[#e6e6e6] text-xs font-medium hover:bg-[#333] transition-colors border-l border-[#3f3f3f]"
                    onClick={onNextWeek}
                >
                    &gt;
                </button>
            </div>
        </div>
    );
};
