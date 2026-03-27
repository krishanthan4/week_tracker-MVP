'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { isSameDay, addDays, format, startOfWeek } from 'date-fns';

interface CurrentTimeIndicatorProps {
    visibleHours: number[];
    weekStart: Date;
}

const CurrentTimeIndicator: React.FC<CurrentTimeIndicatorProps> = ({
    visibleHours,
    weekStart,
}) => {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(new Date());
        }, 60000); // Update every minute
        return () => clearInterval(timer);
    }, []);

    const currentHour = now.getHours();
    const currentMinutes = now.getMinutes();
    const today = format(now, 'yyyy-MM-dd');

    // Find if current day is in the visible week
    const isTodayInWeek = useMemo(() => {
        for (let i = 0; i < 7; i++) {
            if (isSameDay(addDays(weekStart, i), now)) return true;
        }
        return false;
    }, [weekStart, now]);

    // If today isn't in this week, we might still want to show the line across the grid
    // to indicate the "Time" globally, or only show it on "Today"'s column.
    // The mockup shows a line across the whole grid.

    // Calculate top position
    const hourIndex = visibleHours.indexOf(currentHour);

    // If the current hour is NOT visible (collapsed), don't show the indicator
    if (hourIndex === -1) return null;

    // Each hour row is exactly 32px (h-8)
    const ROW_HEIGHT = 32;
    const topPosition = hourIndex * ROW_HEIGHT + (currentMinutes / 60) * ROW_HEIGHT;

    const timeDisplay = format(now, 'h:mm a');

    return (
        <div
            className="absolute left-0 right-0 z-20 pointer-events-none grid grid-cols-8 h-0"
            style={{ top: `${topPosition}px` }}
        >
            {/* Time Badge (Pill) in the columns column */}
            <div className="shrink-0 flex justify-end pr-1 h-0 overflow-visible items-center">
                <div className="bg-[#ff5656] text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm whitespace-nowrap">
                    {timeDisplay}
                </div>
            </div>

            {/* Red Line across the day columns */}
            <div className="col-span-7 grow h-px bg-[#ff5656] opacity-60 self-center" />
        </div>
    );
};

export default CurrentTimeIndicator;
