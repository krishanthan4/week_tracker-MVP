'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { startOfWeek, parseISO } from 'date-fns';
import { toast } from 'sonner';

import useGridStore from '@/store/useGridStore';
import useActivityStore from '@/store/useActivityStore';
import useSettingsStore from '@/store/useSettingsStore';
import { useAuth } from '@/contexts/AuthContext';
import {
    createRangeSelection,
    getActivityForTimeSlot,
    getVisibleSlots,
    isTimeInSleepingHours,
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
    const [justFinishedTouch, setJustFinishedTouch] = useState(false);
    const [selectionStart, setSelectionStart] = useState<CellSelection | null>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const [lastTouchCoords, setLastTouchCoords] = useState<{ x: number; y: number } | null>(null);
    const lastTapInfo = useRef<{ time: number } | null>(null);
    const mobileTapTimer = useRef<NodeJS.Timeout | null>(null);
    const isSelectingRef = useRef(false);

    useEffect(() => {
        isSelectingRef.current = isSelecting;
    }, [isSelecting]);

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
    // Adjust dayOffset if it goes out of bounds when window size changes
    useEffect(() => {
        if (dayOffset + daysToShow > 7) {
            setDayOffset(Math.max(0, 7 - daysToShow));
        }
    }, [daysToShow, dayOffset]);

    const goToPrevDay = useCallback(() => {
        setDayOffset(prev => Math.max(0, prev - 1));
    }, []);

    const goToNextDay = useCallback(() => {
        setDayOffset(prev => Math.min(7 - daysToShow, prev + 1));
    }, [daysToShow]);

    const visibleDayIndices = Array.from({ length: daysToShow }, (_, i) => i + dayOffset);

    const isCellSelected = useCallback(
        (day: string, hour: number, minute: number) =>
            selectedCells.some((c) => c.day === day && c.hour === hour && c.minute === minute),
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
    const fetchActivities = useActivityStore((s) => s.fetchActivities);
    const {
        sleepingHoursStart,
        sleepingHoursEnd,
        gridInterval,
        syncWithFirestore
    } = useSettingsStore();
    const { user } = useAuth();

    // ─── Derived values ───────────────────────────────────────────────────────
    const visibleSlots = getVisibleSlots(
        sleepingHoursCollapsed,
        sleepingHoursStart,
        sleepingHoursEnd,
        gridInterval
    );

    // ─── Mouse handlers ───────────────────────────────────────────────────────
    const handleCellMouseDown = useCallback(
        (event: React.MouseEvent, day: string, hour: number, minute: number) => {
            event.preventDefault();
            setIsSelecting(true);

            if (event.ctrlKey || event.metaKey) {
                setSelectedCells((prev) =>
                    prev.some((c) => c.day === day && c.hour === hour && c.minute === minute)
                        ? prev.filter((c) => !(c.day === day && c.hour === hour && c.minute === minute))
                        : [...prev, { day, hour, minute }]
                );
            } else if (event.shiftKey && selectedCells.length > 0) {
                const lastCell = selectedCells[selectedCells.length - 1];
                setSelectedCells(createRangeSelection(lastCell, { day, hour, minute }, weekStart));
            } else {
                setSelectedCells([{ day, hour, minute }]);
                setSelectionStart({ day, hour, minute });
            }
        },
        [selectedCells, weekStart]
    );

    const handleCellMouseEnter = useCallback(
        (day: string, hour: number, minute: number) => {
            if (isSelecting && selectionStart) {
                setSelectedCells(createRangeSelection(selectionStart, { day, hour, minute }, weekStart));
            }
        },
        [isSelecting, selectionStart, weekStart]
    );

    const handleCellMouseUp = useCallback(() => {
        // Selection end is handled by the global onMouseUp listener
    }, []);

    // ─── Touch handlers for mobile dragging ───────────────────────────────────
    const handleCellTouchStart = useCallback(
        (event: React.TouchEvent, day: string, hour: number, minute: number) => {
            const now = Date.now();
            const delta = lastTapInfo.current ? now - lastTapInfo.current.time : 999;

            if (delta < 300) {
                // Double tap - start selecting for drag
                if (mobileTapTimer.current) {
                    clearTimeout(mobileTapTimer.current);
                    mobileTapTimer.current = null;
                }
                setIsSelecting(true);
            } else {
                // Single tap - just select the cell for now
                setIsSelecting(false);
                setSelectedCells([{ day, hour, minute }]);
            }

            setSelectionStart({ day, hour, minute });
            const touch = event.touches[0];
            setLastTouchCoords({ x: touch.clientX, y: touch.clientY });
            lastTapInfo.current = { time: now };
        },
        []
    );

    const handleGridTouchMove = useCallback(
        (event: React.TouchEvent) => {
            if (!isSelecting || !selectionStart) return;
            // Prevent default scrolling when selecting on mobile
            if (event.cancelable) {
                event.preventDefault();
            }
            const touch = event.touches[0];
            setLastTouchCoords({ x: touch.clientX, y: touch.clientY });

            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            if (element) {
                const timeCell = element.closest('[data-day][data-hour][data-minute]');
                if (timeCell) {
                    const day = timeCell.getAttribute('data-day');
                    const hour = parseInt(timeCell.getAttribute('data-hour') || '0', 10);
                    const minute = parseInt(timeCell.getAttribute('data-minute') || '0', 10);
                    if (day !== null) {
                        setSelectedCells(createRangeSelection(selectionStart, { day, hour, minute }, weekStart));
                    }
                }
            }
        },
        [isSelecting, selectionStart, weekStart]
    );

    const handleGridTouchEnd = useCallback(() => {
        if (isSelecting) {
            // End of a double-tap drag
            if (lastTouchCoords) {
                setLogActivityPosition(lastTouchCoords);
            }
            setIsSelecting(false);
        } else {
            // Potential single tap
            const coords = lastTouchCoords;
            if (coords) {
                mobileTapTimer.current = setTimeout(() => {
                    setLogActivityPosition(coords);
                    mobileTapTimer.current = null;
                }, 300);
            }
        }

        setJustFinishedTouch(true);
        setTimeout(() => setJustFinishedTouch(false), 100);
    }, [isSelecting, lastTouchCoords]);

    const [moreEditsModal, setMoreEditsModal] = useState<{ day: string; hour: number; minute: number } | null>(null);

    // ─── Activity label selection ─────────────────────────────────────────────
    const handleLabelSelect = useCallback(
        (labelId: string) => {
            if (selectedCells.length === 0) return;

            selectedCells.forEach(({ day, hour, minute }) => {
                const dayDate = parseISO(day);
                const existing = getActivityForTimeSlot(day, hour, minute, activities);
                if (existing) removeActivity(existing.id);
                addActivity(dayDate, hour, minute, labelId, cellText);
            });

            toast.success(`Activity logged for ${selectedCells.length} time slot${selectedCells.length > 1 ? 's' : ''}`);
            setLogActivityPosition(null);
            setCellText('');
            setSelectedCells([]);
        },
        [selectedCells, activities, addActivity, removeActivity, cellText]
    );

    const handleClear = useCallback(() => {
        if (selectedCells.length === 0) return;

        selectedCells.forEach(({ day, hour, minute }) => {
            const existing = getActivityForTimeSlot(day, hour, minute, activities);
            if (existing) removeActivity(existing.id);
        });

        toast.success(`Cleared ${selectedCells.length} time slot${selectedCells.length > 1 ? 's' : ''}`);
        setLogActivityPosition(null);
        setCellText('');
        setSelectedCells([]);
    }, [selectedCells, activities, removeActivity]);

    // ─── Global event listeners ───────────────────────────────────────────────
    useEffect(() => {
        const onMouseUp = (e: MouseEvent) => {
            if (isSelectingRef.current && !isMobile) {
                setLogActivityPosition({ x: e.clientX, y: e.clientY });
                setIsSelecting(false);
            }
        };

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedCells([]);
                setLogActivityPosition(null);
            }
        };

        const onClick = (e: MouseEvent) => {
            if (justFinishedTouch) return;
            const selectorDesk = document.getElementById('activity-selector-desktop');
            const selectorMob = document.getElementById('activity-selector-mobile');
            if (selectorDesk?.contains(e.target as Node) || selectorMob?.contains(e.target as Node)) return;

            // Only close if we are on desktop and click outside
            if (!isMobile && gridRef.current && !gridRef.current.contains(e.target as Node)) {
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
    }, [justFinishedTouch, isMobile]);

    // ─── Data synchronization ────────────────────────────────────────────────
    useEffect(() => {
        if (user) {
            fetchActivities();
            syncWithFirestore();
        }
    }, [user, fetchActivities, syncWithFirestore]);

    // ─── Returned API ─────────────────────────────────────────────────────────
    return {
        // Week
        selectedWeek,
        weekStart,
        goToPrevWeek,
        goToNextWeek,
        goToToday,

        // Days (Mobile window)
        dayOffset,
        setDayOffset,
        daysToShow,
        visibleDayIndices,
        goToPrevDay,
        goToNextDay,
        isMobile,

        // Grid ref
        gridRef,

        // Selection
        selectedCells,
        setSelectedCells,
        isCellSelected,
        handleCellMouseDown,
        handleCellMouseEnter,
        handleCellMouseUp,
        handleCellTouchStart,
        handleGridTouchMove,
        handleGridTouchEnd,

        // Modals
        moreEditsModal,
        setMoreEditsModal,

        // Activity popup
        logActivityPosition,
        setLogActivityPosition,
        cellText,
        setCellText,
        handleLabelSelect,
        handleClear,

        // Sleeping hours
        sleepingHoursCollapsed,
        setSleepingHoursCollapsed,
        sleepingHoursStart,
        sleepingHoursEnd,

        // Data
        activities,
        activityLabels,
        visibleSlots,
        gridInterval,

        // Helpers
        isHourInSleepingHours: (hour: number) =>
            isTimeInSleepingHours(hour, sleepingHoursStart, sleepingHoursEnd),
        getActivityForTimeSlot: (day: string, hour: number, minute: number) =>
            getActivityForTimeSlot(day, hour, minute, activities),
    };
}
