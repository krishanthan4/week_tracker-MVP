"use client";
import React, { useState, useRef, useEffect } from 'react';
import { format, parseISO, startOfWeek, addDays, isSameDay } from 'date-fns';
import useActivityStore from '../store/useActivityStore';
import useSettingsStore from '../store/useSettingsStore';
import { FaRegWindowClose, FaChevronDown, FaChevronUp, FaMoon } from 'react-icons/fa';
import { toast } from 'sonner';
import RenderWeekHeader from './weekTimeGrid/RenderWeekHeader';
import RenderActivitySelector from './weekTimeGrid/RenderActivitySelector';
import RenderTimeGrid from './weekTimeGrid/RenderTimeGrid';
import { createRangeSelection, handleCellMouseDown, handleCellMouseEnter, handleCellMouseUp, handleOutsideClick, handleGlobalMouseUp, handleKeyDown, handleLabelSelect, getActivityForDayAndHour, isHourInSleepingHours, isCellSelected } from '@/util/WeeklyTimeGridUtils';
import { DAYS, HOURS } from '@/util/config';

// Define a type for selected cells
type CellSelection = {
  day: string;
  hour: number;
};

const WeeklyTimeGrid: React.FC = () => {
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());
  const [selectedCells, setSelectedCells] = useState<CellSelection[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState<CellSelection | null>(null);
  const [logActivityPosition, setLogActivityPosition] = useState<{ x: number; y: number } | null>(null);
  const [cellText, setCellText] = useState<string>('');
  const [sleepingHoursCollapsed, setSleepingHoursCollapsed] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);

  const activities = useActivityStore((state) => state.activities);
  const activityLabels = useActivityStore((state) => state.activityLabels);
  const addActivity = useActivityStore((state) => state.addActivity);
  const removeActivity = useActivityStore((state) => state.removeActivity);
  const { sleepingHoursStart, sleepingHoursEnd } = useSettingsStore();
  const weekStart = startOfWeek(selectedWeek, { weekStartsOn: 1 });

  // Setup and cleanup event listeners
  useEffect(() => {
    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('mouseup', handleGlobalMouseUp);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('click', handleOutsideClick);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedCells]);


  const visibleHours = getVisibleHours();

  return (
    <div className="relative overflow-hidden w-full">
      <div className="mb-3 flex justify-end items-center">
        <div className="flex space-x-2 items-center">
          {!sleepingHoursCollapsed && (
            <button
              className="flex items-center gap-1 px-2 py-1 hover:bg-[#252525] rounded transition-colors text-xs text-[#999999] hover:text-[#e6e6e6]"
              onClick={() => setSleepingHoursCollapsed(true)}
            >
              <FaMoon className="text-[10px]" />
              <span>Hide Sleeping</span>
            </button>
          )}

          <div className="flex bg-[#252525] rounded border border-[#3f3f3f] overflow-hidden">
            <button
              className="px-3 py-1 text-[#e6e6e6] text-xs font-medium hover:bg-[#333] transition-colors border-r border-[#3f3f3f]"
              onClick={() => {
                const prevWeek = new Date(selectedWeek);
                prevWeek.setDate(prevWeek.getDate() - 7);
                setSelectedWeek(prevWeek);
              }}
            >
              &lt;
            </button>
            <button
              className="px-3 py-1 text-[#e6e6e6] text-xs font-medium hover:bg-[#333] transition-colors"
              onClick={() => setSelectedWeek(new Date())}
            >
              Today
            </button>
            <button
              className="px-3 py-1 text-[#e6e6e6] text-xs font-medium hover:bg-[#333] transition-colors border-l border-[#3f3f3f]"
              onClick={() => {
                const nextWeek = new Date(selectedWeek);
                nextWeek.setDate(nextWeek.getDate() + 7);
                setSelectedWeek(nextWeek);
              }}
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <RenderWeekHeader weekStart={selectedWeek} />
        <RenderTimeGrid visibleHours={visibleHours} activities={activities} sleepingHoursCollapsed={sleepingHoursCollapsed} sleepingHoursStart={sleepingHoursStart} sleepingHoursEnd={sleepingHoursEnd} handleCellMouseDown={handleCellMouseDown} handleCellMouseEnter={handleCellMouseEnter} handleCellMouseUp={handleCellMouseUp} getActivityForDayAndHour={getActivityForDayAndHour} setSleepingHoursCollapsed={setSleepingHoursCollapsed} isHourInSleepingHours={isHourInSleepingHours} isCellSelected={isCellSelected} weekStart={weekStart} gridRef={gridRef} />
      </div>
      <RenderActivitySelector
        logActivityPosition={logActivityPosition}
        selectedCells={selectedCells}
        activityLabels={activityLabels}
        handleLabelSelect={handleLabelSelect}
        cellText={cellText}
        setCellText={setCellText}
        setLogActivityPosition={setLogActivityPosition}
        setSelectedCells={setSelectedCells}
      />

    </div>
  );
};

export default WeeklyTimeGrid;