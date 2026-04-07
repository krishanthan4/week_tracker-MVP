'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { CellSelection } from '@/types/weekGrid';
import { createRangeSelection } from '@/util/WeeklyTimeGridUtils';

interface UseWeekSelectionProps {
    weekStart: Date;
    isMobile: boolean;
    setLogActivityPosition: (pos: { x: number; y: number } | null) => void;
    gridRef: React.RefObject<HTMLDivElement | null>;
}

export function useWeekSelection({
    weekStart,
    isMobile,
    setLogActivityPosition,
    gridRef,
}: UseWeekSelectionProps) {
    const [selectedCells, setSelectedCells] = useState<CellSelection[]>([]);
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectionStart, setSelectionStart] = useState<CellSelection | null>(null);
    const [justFinishedTouch, setJustFinishedTouch] = useState(false);

    const [lastTouchCoords, setLastTouchCoords] = useState<{ x: number; y: number } | null>(null);
    const lastTapInfo = useRef<{ time: number } | null>(null);
    const mobileTapTimer = useRef<NodeJS.Timeout | null>(null);
    const isSelectingRef = useRef(false);

    useEffect(() => {
        isSelectingRef.current = isSelecting;
    }, [isSelecting]);

    // ─── Mouse Handlers ───────────────────────────────────────────────────────
    const handleCellMouseDown = useCallback(
        (event: React.MouseEvent, day: string, hour: number, minute: number) => {
            event.preventDefault();
            setIsSelecting(true);
            isSelectingRef.current = true;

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
        // Handled by global listener
    }, []);

    // ─── Touch Handlers ───────────────────────────────────────────────────────
    const handleCellTouchStart = useCallback(
        (event: React.TouchEvent, day: string, hour: number, minute: number) => {
            const now = Date.now();
            const delta = lastTapInfo.current ? now - lastTapInfo.current.time : 999;

            if (delta < 300) {
                if (mobileTapTimer.current) {
                    clearTimeout(mobileTapTimer.current);
                    mobileTapTimer.current = null;
                }
                setIsSelecting(true);
            } else {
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
            if (event.cancelable) event.preventDefault();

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
            if (lastTouchCoords) setLogActivityPosition(lastTouchCoords);
            setIsSelecting(false);
        } else {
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
    }, [isSelecting, lastTouchCoords, setLogActivityPosition]);

    // ─── Global Events ────────────────────────────────────────────────────────
    useEffect(() => {
        const onMouseUp = (e: MouseEvent) => {
            if (isSelectingRef.current && !isMobile) {
                setLogActivityPosition({ x: e.clientX, y: e.clientY });
                setIsSelecting(false);
                isSelectingRef.current = false;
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
    }, [justFinishedTouch, isMobile, setLogActivityPosition, gridRef]);

    return {
        selectedCells,
        setSelectedCells,
        isSelecting,
        handleCellMouseDown,
        handleCellMouseEnter,
        handleCellMouseUp,
        handleCellTouchStart,
        handleGridTouchMove,
        handleGridTouchEnd,
    };
}
