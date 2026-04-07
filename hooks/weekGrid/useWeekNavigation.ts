'use client';

import { useState, useCallback, useEffect } from 'react';
import { startOfWeek } from 'date-fns';
import useGridStore from '@/store/useGridStore';

export function useWeekNavigation() {
    const { selectedWeek, setSelectedWeek } = useGridStore();
    const weekStart = startOfWeek(selectedWeek, { weekStartsOn: 1 });

    const goToPrevWeek = useCallback(() => {
        setSelectedWeek((d: Date) => {
            const prev = new Date(d);
            prev.setDate(prev.getDate() - 7);
            return prev;
        });
    }, [setSelectedWeek]);

    const goToNextWeek = useCallback(() => {
        setSelectedWeek((d: Date) => {
            const next = new Date(d);
            next.setDate(next.getDate() + 7);
            return next;
        });
    }, [setSelectedWeek]);

    const goToToday = useCallback(() => setSelectedWeek(new Date()), [setSelectedWeek]);

    // ─── Mobile Day Window ──────────────────────────────────────────────────
    const [dayOffset, setDayOffset] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const daysToShow = isMobile ? 3 : 7;

    // Clamped day offset to ensure we don't go out of bounds (e.g. if switching between mobile/desktop)
    const clampedDayOffset = Math.min(dayOffset, Math.max(0, 7 - daysToShow));

    const goToPrevDay = useCallback(() => {
        setDayOffset(prev => Math.max(0, prev - 1));
    }, []);

    const goToNextDay = useCallback(() => {
        setDayOffset(prev => Math.min(7 - daysToShow, prev + 1));
    }, [daysToShow]);

    const visibleDayIndices = Array.from({ length: daysToShow }, (_, i) => i + clampedDayOffset);

    return {
        selectedWeek,
        weekStart,
        goToPrevWeek,
        goToNextWeek,
        goToToday,
        dayOffset,
        setDayOffset,
        isMobile,
        daysToShow,
        visibleDayIndices,
        goToPrevDay,
        goToNextDay,
    };
}
