'use client';

import React from 'react';
import { useWeekGrid } from '@/hooks/useWeekGrid';
import RenderWeekHeader from './weekTimeGrid/RenderWeekHeader';
import RenderTimeGrid from './weekTimeGrid/RenderTimeGrid';
import ActivitySelector from '@/components/weekTimeGrid/ActivitySelector';
import MoreEditsModal from '@/components/weekTimeGrid/MoreEditsModal';
import { format, addDays } from 'date-fns';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const WeeklyTimeGrid: React.FC = () => {
  const grid = useWeekGrid();

  return (
    <div className="relative pb-16 md:pb-2 overflow-y-auto sm:px-2 px-0">
      {/* ── Mobile Day Navigation ── */}
      {grid.isMobile && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-[#2f2f2f] sticky z-10">
          <button
            onClick={grid.goToPrevDay}
            disabled={grid.dayOffset === 0}
            className="p-1 text-[#888] disabled:opacity-30"
          >
            <FiChevronLeft size={20} />
          </button>

          <div className="text-xs font-medium text-[#e6e6e6]">
            {format(addDays(grid.weekStart, grid.dayOffset), 'MMM d')} - {format(addDays(grid.weekStart, grid.dayOffset + grid.daysToShow - 1), 'MMM d')}
          </div>

          <button
            onClick={grid.goToNextDay}
            disabled={grid.dayOffset + grid.daysToShow >= 7}
            className="p-1 text-[#888] disabled:opacity-30"
          >
            <FiChevronRight size={20} />
          </button>
        </div>
      )}

      {/* ── Grid ── */}
      <div className="overflow-x-auto">
        <div className="sticky  z-4">
          <RenderWeekHeader weekStart={grid.weekStart} visibleDayIndices={grid.visibleDayIndices} />
        </div>
        <RenderTimeGrid
          gridRef={grid.gridRef}
          weekStart={grid.weekStart}
          visibleSlots={grid.visibleSlots}
          activities={grid.activities}
          activityLabels={grid.activityLabels}
          sleepingHoursCollapsed={grid.sleepingHoursCollapsed}
          sleepingHoursStart={grid.sleepingHoursStart}
          sleepingHoursEnd={grid.sleepingHoursEnd}
          isCellSelected={grid.isCellSelected}
          isHourInSleepingHours={grid.isHourInSleepingHours}
          getActivityForTimeSlot={grid.getActivityForTimeSlot}
          onCellMouseDown={grid.handleCellMouseDown}
          onCellMouseEnter={grid.handleCellMouseEnter}
          onCellMouseUp={grid.handleCellMouseUp}
          onGridTouchMove={grid.handleGridTouchMove}
          onGridTouchEnd={grid.handleGridTouchEnd}
          onCellTouchStart={grid.handleCellTouchStart}
          onExpandSleepingHours={() => grid.setSleepingHoursCollapsed(false)}
          visibleDayIndices={grid.visibleDayIndices}
        />
      </div>

      {/* ── Activity popup ── */}
      <ActivitySelector
        position={grid.logActivityPosition}
        selectedCells={grid.selectedCells}
        activityLabels={grid.activityLabels}
        cellText={grid.cellText}
        onTextChange={grid.setCellText}
        onLabelSelect={grid.handleLabelSelect}
        onClear={grid.handleClear}
        onEdit={() => {
          if (grid.selectedCells.length > 0) {
            const cell = grid.selectedCells[0];
            grid.setMoreEditsModal({ day: cell.day, hour: cell.hour, minute: cell.minute });
            grid.setLogActivityPosition(null);
          }
        }}
        onClose={() => {
          grid.setLogActivityPosition(null);
          grid.setSelectedCells([]);
        }}
        isMobile={grid.isMobile}
      />

      {/* ── More Edits Context Modal ── */}
      <MoreEditsModal
        isOpen={!!grid.moreEditsModal}
        onClose={() => grid.setMoreEditsModal(null)}
        day={grid.moreEditsModal?.day || ''}
        hour={grid.moreEditsModal?.hour || 0}
        minute={grid.moreEditsModal?.minute || 0}
        activity={grid.moreEditsModal ? grid.getActivityForTimeSlot(grid.moreEditsModal.day, grid.moreEditsModal.hour, grid.moreEditsModal.minute) : undefined}
      />
    </div>
  );
};

export default WeeklyTimeGrid;