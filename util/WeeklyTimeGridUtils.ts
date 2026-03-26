import { format, parseISO, addDays, isSameDay } from 'date-fns';

// Handle mouse down on a cell - start selection process
export const handleCellMouseDown = (event: React.MouseEvent, day: string, hour: number) => {
    event.preventDefault();
    setIsSelecting(true);

    // Handle different selection modes based on key modifiers
    if (event.ctrlKey || event.metaKey) {
        // Ctrl/Cmd+click: Toggle selection of individual cell
        if (isCellSelected(day, hour)) {
            // Remove from selection if already selected
            setSelectedCells(selectedCells.filter(cell => !(cell.day === day && cell.hour === hour)));
        } else {
            // Add to selection if not already selected
            setSelectedCells([...selectedCells, { day, hour }]);
        }
    } else if (event.shiftKey && selectedCells.length > 0) {
        // Shift+click: Create range selection from last selected cell
        const lastCell = selectedCells[selectedCells.length - 1];
        const rangeSelection = createRangeSelection(lastCell, { day, hour });
        setSelectedCells(rangeSelection);
    } else {
        // Regular click: Start new selection
        setSelectedCells([{ day, hour }]);
        setSelectionStart({ day, hour });
    }

    // Set position for activity selector
    setLogActivityPosition({ x: event.clientX, y: event.clientY });
};

// Handle mouse enter on a cell - extend selection if currently selecting
export const handleCellMouseEnter = (day: string, hour: number) => {
    if (isSelecting && selectionStart) {
        // Create range selection from start point to current cell
        const rangeSelection = createRangeSelection(selectionStart, { day, hour });
        setSelectedCells(rangeSelection);
    }
};

// Handle mouse up - end selection process
export const handleCellMouseUp = () => {
    setIsSelecting(false);
};

// Check if a cell is selected
export const isCellSelected = (day: string, hour: number): boolean => {
    return selectedCells.some(cell => cell.day === day && cell.hour === hour);
};

// Create a selection range between two cells
export const createRangeSelection = (start: CellSelection, end: CellSelection): CellSelection[] => {
    const selection: CellSelection[] = [];

    // Find indices for the days in our week
    const dayIndexStart = DAYS.findIndex((_, index) => {
        const date = addDays(weekStart, index);
        return format(date, 'yyyy-MM-dd') === start.day;
    });

    const dayIndexEnd = DAYS.findIndex((_, index) => {
        const date = addDays(weekStart, index);
        return format(date, 'yyyy-MM-dd') === end.day;
    });

    // Determine the range boundaries (min to max to handle selection in any direction)
    const minDayIndex = Math.min(dayIndexStart, dayIndexEnd);
    const maxDayIndex = Math.max(dayIndexStart, dayIndexEnd);
    const minHour = Math.min(start.hour, end.hour);
    const maxHour = Math.max(start.hour, end.hour);

    // Create the selection by iterating through the range
    for (let dayIndex = minDayIndex; dayIndex <= maxDayIndex; dayIndex++) {
        const date = addDays(weekStart, dayIndex);
        const dayStr = format(date, 'yyyy-MM-dd');

        for (let hour = minHour; hour <= maxHour; hour++) {
            selection.push({ day: dayStr, hour });
        }
    }

    return selection;
};

// Handle click outside of the grid - clear selection
export const handleOutsideClick = (event: MouseEvent) => {
    // Don't clear selection if clicking the activity selector
    const activitySelector = document.getElementById('activity-selector');
    if (activitySelector && activitySelector.contains(event.target as Node)) {
        return;
    }

    // Clear selection if clicking outside the grid
    if (gridRef.current && !gridRef.current.contains(event.target as Node)) {
        setLogActivityPosition(null);
        setSelectedCells([]);
    }
};

// Handle global mouse up - end selection process
export const handleGlobalMouseUp = () => {
    setIsSelecting(false);
};

// Handle key press - ESC to cancel selection
export const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
        setSelectedCells([]);
        setLogActivityPosition(null);
    }
};

// Apply activity to selected cells
export const handleLabelSelect = (labelId: string) => {
    if (selectedCells.length > 0) {
        // Apply the selected label and text to all selected cells
        selectedCells.forEach(({ day, hour }) => {
            const dayDate = parseISO(day);

            // Check if an activity already exists and remove it
            const existingActivity = getActivityForDayAndHour(day, hour);
            if (existingActivity) {
                removeActivity(existingActivity.id);
            }

            // Add the new activity
            addActivity(dayDate, hour, labelId, cellText);
        });

        toast.success(`Activity logged for ${selectedCells.length} time slots`);

        // Reset state
        setLogActivityPosition(null);
        setCellText('');
        setSelectedCells([]);
    }
};


// Format hour for display (24-hour to 12-hour with AM/PM)
export const formatHourForDisplay = (hour: number) => {
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
};

// Get activity for a specific day and hour
export const getActivityForDayAndHour = (day: string, hour: number, activities: any[]) => {
    const dayDate = parseISO(day);

    return activities.find((activity: any) => {
        const activityDate = new Date(activity.date);
        return (
            activityDate.getHours() === hour &&
            isSameDay(activityDate, dayDate)
        );
    });
};

// Check if an hour is within sleeping hours
export const isHourInSleepingHours = (hour: number) => {
    if (sleepingHoursStart < sleepingHoursEnd) {
        // Simple case: e.g., 22:00 to 06:00
        return hour >= sleepingHoursStart && hour < sleepingHoursEnd;
    } else {
        // Case that spans midnight: e.g., 22:00 to 06:00
        return hour >= sleepingHoursStart || hour < sleepingHoursEnd;
    }
};

// Get visible hours based on collapsed state
export const  = () => {
    if (!sleepingHoursCollapsed) {
        return HOURS;
    }

    // Filter out sleeping hours when collapsed
    return HOURS.filter(hour => !isHourInSleepingHours(hour));
};
