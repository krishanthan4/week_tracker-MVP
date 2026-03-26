'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { startOfWeek, parseISO } from 'date-fns';
import { toast } from 'sonner';

import useGridStore from '@/store/useGridStore';
import useActivityStore from '@/store/useActivityStore';
import useSettingsStore from '@/store/useSettingsStore';
import {
    createRangeSelection,
    getActivityForDayAndHour,
    getVisibleHours,
    isHourInSleepingHours,
} from '@/util/WeeklyTimeGridUtils';
import { CellSelection } from '@/types/weekGrid';

export function useWeekGrid() {
    // ─── Week navigation ──────────────────────────────────────────────────────
    const { selectedWeek, setSelectedWeek, sleepingHoursCollapsed, setSleepingHoursCollapsed } = useGridStore();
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

    // ─── Cell selection ───────────────────────────────────────────────────────
    const [selectedCells, setSelectedCells] = useState<CellSelection[]>([]);
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectionStart, setSelectionStart] = useState<CellSelection | null>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const isCellSelected = useCallback(
        (day: string, hour: number) =>
            selectedCells.some((c) => c.day === day && c.hour === hour),
        [selectedCells]
    );

    // ─── Activity selector popup ──────────────────────────────────────────────
    const [logActivityPosition, setLogActivityPosition] = useState<{
        x: number;
        y: number;
    } | null>(null);
    const [cellText, setCellText] = useState('');

    // ─── Sleeping hours collapsed state ───────────────────────────────────────
    // state is now fetched from useGridStore 

    // ─── Store data ───────────────────────────────────────────────────────────
    const activities = useActivityStore((s) => s.activities);
    const activityLabels = useActivityStore((s) => s.activityLabels);
    const addActivity = useActivityStore((s) => s.addActivity);
    const removeActivity = useActivityStore((s) => s.removeActivity);
    const { sleepingHoursStart, sleepingHoursEnd } = useSettingsStore();

    // ─── Derived values ───────────────────────────────────────────────────────
    const visibleHours = getVisibleHours(
        sleepingHoursCollapsed,
        sleepingHoursStart,
        sleepingHoursEnd
    );

    // ─── Mouse handlers ───────────────────────────────────────────────────────
    const handleCellMouseDown = useCallback(
        (event: React.MouseEvent, day: string, hour: number) => {
            event.preventDefault();
            setIsSelecting(true);

            if (event.ctrlKey || event.metaKey) {
                setSelectedCells((prev) =>
                    prev.some((c) => c.day === day && c.hour === hour)
                        ? prev.filter((c) => !(c.day === day && c.hour === hour))
                        : [...prev, { day, hour }]
                );
            } else if (event.shiftKey && selectedCells.length > 0) {
                const lastCell = selectedCells[selectedCells.length - 1];
                setSelectedCells(createRangeSelection(lastCell, { day, hour }, weekStart));
            } else {
                setSelectedCells([{ day, hour }]);
                setSelectionStart({ day, hour });
            }

            setLogActivityPosition({ x: event.clientX, y: event.clientY });
        },
        [selectedCells, weekStart]
    );

    const handleCellMouseEnter = useCallback(
        (day: string, hour: number) => {
            if (isSelecting && selectionStart) {
                setSelectedCells(createRangeSelection(selectionStart, { day, hour }, weekStart));
            }
        },
        [isSelecting, selectionStart, weekStart]
    );

    const handleCellMouseUp = useCallback(() => {
        setIsSelecting(false);
    }, []);

    // ─── Activity label selection ─────────────────────────────────────────────
    const handleLabelSelect = useCallback(
        (labelId: string) => {
            if (selectedCells.length === 0) return;

            selectedCells.forEach(({ day, hour }) => {
                const dayDate = parseISO(day);
                const existing = getActivityForDayAndHour(day, hour, activities);
                if (existing) removeActivity(existing.id);
                addActivity(dayDate, hour, labelId, cellText);
            });

            toast.success(`Activity logged for ${selectedCells.length} time slot${selectedCells.length > 1 ? 's' : ''}`);
            setLogActivityPosition(null);
            setCellText('');
            setSelectedCells([]);
        },
        [selectedCells, activities, addActivity, removeActivity, cellText]
    );

    // ─── Global event listeners ───────────────────────────────────────────────
    useEffect(() => {
        const onMouseUp = () => setIsSelecting(false);

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedCells([]);
                setLogActivityPosition(null);
            }
        };

        const onClick = (e: MouseEvent) => {
            const selector = document.getElementById('activity-selector');
            if (selector?.contains(e.target as Node)) return;
            if (gridRef.current && !gridRef.current.contains(e.target as Node)) {
                setLogActivityPosition(null);
                setSelectedCells([]);
            }
        };

        document.addEventListener('mouseup', onMouseUp);
        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('click', onClick);
        return () => {
            document.removeEventListener('mouseup', onMouseUp);
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('click', onClick);
        };
    }, []);

    // ─── Returned API ─────────────────────────────────────────────────────────
    return {
        // Week
        selectedWeek,
        weekStart,
        goToPrevWeek,
        goToNextWeek,
        goToToday,

        // Grid ref
        gridRef,

        // Selection
        selectedCells,
        setSelectedCells,
        isCellSelected,
        handleCellMouseDown,
        handleCellMouseEnter,
        handleCellMouseUp,

        // Activity popup
        logActivityPosition,
        setLogActivityPosition,
        cellText,
        setCellText,
        handleLabelSelect,

        // Sleeping hours
        sleepingHoursCollapsed,
        setSleepingHoursCollapsed,
        sleepingHoursStart,
        sleepingHoursEnd,

        // Data
        activities,
        activityLabels,
        visibleHours,

        // Helpers
        isHourInSleepingHours: (hour: number) =>
            isHourInSleepingHours(hour, sleepingHoursStart, sleepingHoursEnd),
        getActivityForDayAndHour: (day: string, hour: number) =>
            getActivityForDayAndHour(day, hour, activities),
    };
}
