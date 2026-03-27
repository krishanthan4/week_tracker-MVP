'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { isSameDay, addDays, format } from 'date-fns';
import useSettingsStore from '@/store/useSettingsStore';

interface CurrentTimeIndicatorProps {
    visibleSlots: { hour: number; minute: number }[];
    weekStart: Date;
    visibleDayIndices: number[];
}

const CurrentTimeIndicator: React.FC<CurrentTimeIndicatorProps> = ({
    visibleSlots,
    weekStart,
    visibleDayIndices,
}) => {
    const [now, setNow] = useState(new Date());
    const { gridInterval } = useSettingsStore();

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(new Date());
        }, 60000); // Update every minute
        return () => clearInterval(timer);
    }, []);

    const currentHour = now.getHours();
    const currentMinutes = now.getMinutes();

    // Find the slot that contains the current time
    // A slot (h, m) covers the range [ (h:m), (h:m + interval) )
    const slotIndex = visibleSlots.findIndex(s => {
        const slotStartTotal = s.hour * 60 + s.minute;
        const slotEndTotal = slotStartTotal + gridInterval;
        const currentTotal = currentHour * 60 + currentMinutes;
        return currentTotal >= slotStartTotal && currentTotal < slotEndTotal;
    });

    // If the current slot is NOT visible (collapsed), don't show the indicator
    if (slotIndex === -1) return null;

    const currentSlot = visibleSlots[slotIndex];
    const minsIntoSlot = currentMinutes - currentSlot.minute + (currentHour - currentSlot.hour) * 60;

    // Each slot row is exactly 32px (h-8)
    const ROW_HEIGHT = 32;
    const topPosition = slotIndex * ROW_HEIGHT + (minsIntoSlot / gridInterval) * ROW_HEIGHT;

    const timeDisplay = format(now, 'h:mm a');

    return (
        <div
            className="absolute left-0 right-0 z-20 pointer-events-none grid h-0"
            style={{
                top: `${topPosition}px`,
                gridTemplateColumns: `auto repeat(${visibleDayIndices.length}, 1fr)`
            }}
        >
            {/* Time Badge (Pill) in the columns column */}
            <div className="w-[50px] sm:w-[55px] shrink-0 flex justify-start pr-1 h-0 overflow-visible items-center">
                <div className="bg-[#ff5656] text-white z-10 text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm whitespace-nowrap">
                    {timeDisplay}
                </div>
            </div>

            {/* Red Line across the day columns */}
            <div className="grow h-px bg-[#ff5656] opacity-30 self-center"
                style={{ gridColumn: `span ${visibleDayIndices.length}` }} />
        </div>
    );
};

export default CurrentTimeIndicator;
