'use client';

import { useState, useRef, useCallback } from 'react';
import { useWeekNavigation } from './weekGrid/useWeekNavigation';
import { useWeekSelection } from './weekGrid/useWeekSelection';
import { useWeekActivityActions } from './weekGrid/useWeekActivityActions';
import { useWeekGridData } from './weekGrid/useWeekGridData';

export function useWeekGrid() {
    const gridRef = useRef<HTMLDivElement>(null);
    const [moreEditsModal, setMoreEditsModal] = useState<{ day: string; hour: number; minute: number } | null>(null);

    const [logActivityPosition, setLogActivityPosition] = useState<{ x: number; y: number } | null>(null);
    const [cellText, setCellText] = useState('');

    // 1. Navigation & Environment
    const nav = useWeekNavigation();

    // 2. Data & Settings
    const data = useWeekGridData();

    // 3. Selection
    const selection = useWeekSelection({
        weekStart: nav.weekStart,
        isMobile: nav.isMobile,
        setLogActivityPosition,
        gridRef,
    });

    // 4. Activity Actions
    const { handleLabelSelect, handleClear } = useWeekActivityActions({
        selectedCells: selection.selectedCells,
        setSelectedCells: selection.setSelectedCells,
        setLogActivityPosition,
        setCellText,
        cellText,
    });

    const isCellSelected = useCallback(
        (day: string, hour: number, minute: number) =>
            selection.selectedCells.some((c) => c.day === day && c.hour === hour && c.minute === minute),
        [selection.selectedCells]
    );

    return {
        ...nav,
        ...data,
        ...selection,
        logActivityPosition,
        setLogActivityPosition,
        cellText,
        setCellText,
        handleLabelSelect,
        handleClear,
        gridRef,
        isCellSelected,
        moreEditsModal,
        setMoreEditsModal,
    };
}
