import { format, parseISO, addDays, isSameDay } from 'date-fns';
import { Activity } from '@/store/useActivityStore';
import { CellSelection } from '@/types/weekGrid';
import { DAYS, HOURS } from '@/util/config';

// ─── Pure utility functions ────────────────────────────────────────────────

/** Format a 24-hour value to a human-readable 12-hour AM/PM string. */
export const formatHourForDisplay = (hour: number): string => {
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
};

/** Return the activity that matches a given day string and hour slot. */
export const getActivityForDayAndHour = (
    day: string,
    hour: number,
    activities: Activity[]
): Activity | undefined => {
    const dayDate = parseISO(day);
    return activities.find((activity) => {
        const activityDate = new Date(activity.date);
        return activityDate.getHours() === hour && isSameDay(activityDate, dayDate);
    });
};

/** Return true if the given hour falls inside the sleeping-hours window. */
export const isHourInSleepingHours = (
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

/** Return only the hours that should be visible given the collapsed state. */
export const getVisibleHours = (
    sleepingHoursCollapsed: boolean,
    sleepingHoursStart: number,
    sleepingHoursEnd: number
): number[] => {
    if (!sleepingHoursCollapsed) return HOURS;
    return HOURS.filter(
        (h) => !isHourInSleepingHours(h, sleepingHoursStart, sleepingHoursEnd)
    );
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
    const minHour = Math.min(start.hour, end.hour);
    const maxHour = Math.max(start.hour, end.hour);

    for (let dayIndex = minDayIndex; dayIndex <= maxDayIndex; dayIndex++) {
        const dayStr = format(addDays(weekStart, dayIndex), 'yyyy-MM-dd');
        for (let hour = minHour; hour <= maxHour; hour++) {
            selection.push({ day: dayStr, hour });
        }
    }
    return selection;
};
