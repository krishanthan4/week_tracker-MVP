'use client';

import { useState, useCallback } from 'react';
import { parseISO } from 'date-fns';
import { toast } from 'sonner';
import useActivityStore from '@/store/useActivityStore';
import { getActivityForTimeSlot } from '@/util/WeeklyTimeGridUtils';
import { CellSelection } from '@/types/weekGrid';

interface UseWeekActivityActionsProps {
    selectedCells: CellSelection[];
    setSelectedCells: (cells: CellSelection[]) => void;
    setLogActivityPosition: (pos: { x: number; y: number } | null) => void;
    cellText: string;
    setCellText: (text: string) => void;
}

export function useWeekActivityActions({
    selectedCells,
    setSelectedCells,
    setLogActivityPosition,
    cellText,
    setCellText,
}: UseWeekActivityActionsProps) {
    const activities = useActivityStore((s) => s.activities);
    const addActivity = useActivityStore((s) => s.addActivity);
    const removeActivity = useActivityStore((s) => s.removeActivity);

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
        [selectedCells, activities, addActivity, removeActivity, cellText, setSelectedCells, setLogActivityPosition, setCellText]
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
    }, [selectedCells, activities, removeActivity, setSelectedCells, setLogActivityPosition, setCellText]);

    return {
        handleLabelSelect,
        handleClear,
    };
}
