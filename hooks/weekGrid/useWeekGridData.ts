'use client';

import { useEffect } from 'react';
import useGridStore from '@/store/useGridStore';
import useActivityStore from '@/store/useActivityStore';
import useSettingsStore from '@/store/useSettingsStore';
import { useAuth } from '@/contexts/AuthContext';
import {
    getVisibleSlots,
    isTimeInSleepingHours,
    getActivityForTimeSlot as getActivityUtil,
} from '@/util/WeeklyTimeGridUtils';

export function useWeekGridData() {
    const { sleepingHoursCollapsed, setSleepingHoursCollapsed } = useGridStore();
    const activities = useActivityStore((s) => s.activities);
    const activityLabels = useActivityStore((s) => s.activityLabels);
    const fetchActivities = useActivityStore((s) => s.fetchActivities);

    const {
        sleepingHoursStart,
        sleepingHoursEnd,
        gridInterval,
        syncWithFirestore
    } = useSettingsStore();

    const { user } = useAuth();

    const visibleSlots = getVisibleSlots(
        sleepingHoursCollapsed,
        sleepingHoursStart,
        sleepingHoursEnd,
        gridInterval
    );

    useEffect(() => {
        if (user) {
            fetchActivities();
            syncWithFirestore();
        }
    }, [user, fetchActivities, syncWithFirestore]);

    return {
        activities,
        activityLabels,
        sleepingHoursCollapsed,
        setSleepingHoursCollapsed,
        sleepingHoursStart,
        sleepingHoursEnd,
        gridInterval,
        visibleSlots,
        isHourInSleepingHours: (hour: number) =>
            isTimeInSleepingHours(hour, sleepingHoursStart, sleepingHoursEnd),
        getActivityForTimeSlot: (day: string, hour: number, minute: number) =>
            getActivityUtil(day, hour, minute, activities),
    };
}
