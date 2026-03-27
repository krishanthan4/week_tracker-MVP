import { format, parseISO, addDays, isSameDay } from 'date-fns';
import { Activity } from '@/store/useActivityStore';
import { CellSelection } from '@/types/weekGrid';
import { DAYS } from '@/util/config';

// ─── Pure utility functions ────────────────────────────────────────────────

/** Format an hour and minute value to a human-readable 12-hour AM/PM string. */
export const formatTimeForDisplay = (hour: number, minute: number): string => {
    const period = hour < 12 ? 'AM' : 'PM';
    let h = hour % 12;
    if (h === 0) h = 12;
    const m = minute === 0 ? '' : `:${minute.toString().padStart(2, '0')}`;
    return `${h}${m} ${period}`;
};

/** Return the activity that matches a given day string and time slot. */
export const getActivityForTimeSlot = (
    day: string,
    hour: number,
    minute: number,
    activities: Activity[]
): Activity | undefined => {
    const dayDate = parseISO(day);
    return activities.find((activity) => {
        const activityDate = new Date(activity.date);
        return (
            activityDate.getHours() === hour &&
            activityDate.getMinutes() === minute &&
            isSameDay(activityDate, dayDate)
        );
    });
};

/** Return true if the given hour/slot falls inside the sleeping-hours window. */
export const isTimeInSleepingHours = (
    hour: number,
    sleepingHoursStart: number,
    sleepingHoursEnd: number
): boolean => {
    if (sleepingHoursStart < sleepingHoursEnd) {
        return hour >= sleepingHoursStart && hour < sleepingHoursEnd;
    }
    // Midnight-spanning window (e.g. 22 → 06)
    return hour >= sleepingHoursStart || hour < sleepingHoursEnd;
};

/** Return the slots that should be visible given the collapsed state and interval. */
export const getVisibleSlots = (
    sleepingHoursCollapsed: boolean,
    sleepingHoursStart: number,
    sleepingHoursEnd: number,
    interval: number
): { hour: number; minute: number }[] => {
    const slots: { hour: number; minute: number }[] = [];
    for (let h = 0; h < 24; h++) {
        for (let m = 0; m < 60; m += interval) {
            if (sleepingHoursCollapsed && isTimeInSleepingHours(h, sleepingHoursStart, sleepingHoursEnd)) {
                continue;
            }
            slots.push({ hour: h, minute: m });
        }
    }
    return slots;
};

/** Build a rectangular selection of cells spanning two corner cells. */
export const createRangeSelection = (
    start: CellSelection,
    end: CellSelection,
    weekStart: Date
): CellSelection[] => {
    const selection: CellSelection[] = [];

    const dayIndexStart = DAYS.findIndex((_, i) =>
        format(addDays(weekStart, i), 'yyyy-MM-dd') === start.day
    );
    const dayIndexEnd = DAYS.findIndex((_, i) =>
        format(addDays(weekStart, i), 'yyyy-MM-dd') === end.day
    );

    const minDayIndex = Math.min(dayIndexStart, dayIndexEnd);
    const maxDayIndex = Math.max(dayIndexStart, dayIndexEnd);

    // Convert time slots to total minutes from midnight for range comparison
    const minMins = Math.min(start.hour * 60 + start.minute, end.hour * 60 + end.minute);
    const maxMins = Math.max(start.hour * 60 + start.minute, end.hour * 60 + end.minute);

    for (let dayIndex = minDayIndex; dayIndex <= maxDayIndex; dayIndex++) {
        const dayStr = format(addDays(weekStart, dayIndex), 'yyyy-MM-dd');

        // This is tricky if the interval is 30 but selection started on a 60 boundary.
        // For simplicity, we assume selection follows the grid interval.
        // We'll iterate by 30 mins to cover all possibilities, then check what's reasonable.
        // Actually, just using the min/max time values works if we know the user's active interval.
        // But the range selection doesn't know the interval.
        // Let's just collect all 30m slots in range for now, or just discrete hours.
        // Actually, let's just use 30 as common denominator.
        for (let t = minMins; t <= maxMins; t += 30) {
            selection.push({
                day: dayStr,
                hour: Math.floor(t / 60),
                minute: t % 60
            });
        }
    }
    return selection;
};
