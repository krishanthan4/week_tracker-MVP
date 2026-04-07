'use client';

import { useMemo } from 'react';
import { subDays, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { Activity, ActivityLabel } from '@/store/useActivityStore';

interface Range {
    label: string;
    days: number;
    isYesterday?: boolean;
}

export function useActivityStatsCalculation(
    activities: Activity[],
    activityLabels: ActivityLabel[],
    selectedTimeRange: Range,
    gridInterval: number,
    sleepingHoursStart: number,
    sleepingHoursEnd: number
) {
    return useMemo(() => {
        const now = new Date();
        let rangeStartDate: Date, rangeEndDate: Date;

        if (selectedTimeRange.isYesterday) {
            rangeStartDate = startOfDay(subDays(now, 1));
            rangeEndDate = endOfDay(subDays(now, 1));
        } else {
            rangeStartDate = startOfDay(subDays(now, selectedTimeRange.days - 1));
            rangeEndDate = endOfDay(now);
        }

        const filtered = activities.filter(activity => {
            const activityDate = parseISO(activity.date);
            return isWithinInterval(activityDate, { start: rangeStartDate, end: rangeEndDate });
        });

        // Calculate activity distribution
        const activityCounts: Record<string, number> = {};
        const activitySet = new Set(filtered.map(a => {
            const d = parseISO(a.date);
            return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}-${d.getMinutes()}`;
        }));

        filtered.forEach(activity => {
            const components = activity.components?.length ? activity.components : [{ labelId: activity.labelId, percentage: 100 }];
            components.forEach(comp => {
                activityCounts[comp.labelId] = (activityCounts[comp.labelId] || 0) + (comp.percentage / 100);
            });
        });

        // Calculate default sleep gaps
        let defaultSleepGapHours = 0;
        const limit = rangeEndDate < now ? rangeEndDate : now;
        const intervalTime = new Date(rangeStartDate);

        while (intervalTime <= limit) {
            const hour = intervalTime.getHours();
            const isSleepWindow = sleepingHoursStart <= sleepingHoursEnd
                ? hour >= sleepingHoursStart && hour < sleepingHoursEnd
                : hour >= sleepingHoursStart || hour < sleepingHoursEnd;

            if (isSleepWindow) {
                const key = `${intervalTime.getFullYear()}-${intervalTime.getMonth()}-${intervalTime.getDate()}-${intervalTime.getHours()}-${intervalTime.getMinutes()}`;
                if (!activitySet.has(key)) {
                    defaultSleepGapHours += (gridInterval / 60);
                }
            }
            intervalTime.setMinutes(intervalTime.getMinutes() + gridInterval);
        }

        if (defaultSleepGapHours > 0) {
            const sleepLabel = activityLabels.find(l => l.category === 'sleep');
            if (sleepLabel) {
                activityCounts[sleepLabel.id] = (activityCounts[sleepLabel.id] || 0) + (defaultSleepGapHours / (gridInterval / 60));
            }
        }

        const stats = activityLabels.map(label => {
            const count = activityCounts[label.id] || 0;
            const hours = count * (gridInterval / 60);
            return { label, count, hours };
        }).filter(s => s.count > 0).sort((a, b) => b.count - a.count);

        const totalHours = stats.reduce((acc, s) => acc + s.hours, 0);

        const categoryStats = {
            productive: stats.filter(s => s.label.category === 'productive').reduce((acc, s) => acc + s.hours, 0),
            sleep: stats.filter(s => s.label.category === 'sleep').reduce((acc, s) => acc + s.hours, 0),
            less_productive: stats.filter(s => s.label.category === 'less_productive').reduce((acc, s) => acc + s.hours, 0),
            wasted: stats.filter(s => s.label.category === 'wasted').reduce((acc, s) => acc + s.hours, 0),
        };

        return {
            filteredActivities: filtered,
            activityStats: stats.map(s => ({ ...s, percentage: totalHours > 0 ? Math.round((s.hours / totalHours) * 100) : 0 })),
            categoryStats,
            totalHours,
            activityCounts
        };
    }, [activities, activityLabels, selectedTimeRange, gridInterval, sleepingHoursStart, sleepingHoursEnd]);
}
