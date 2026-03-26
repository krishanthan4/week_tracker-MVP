'use client';

import React from 'react';
import { useWeekGrid } from '@/hooks/useWeekGrid';
import RenderWeekHeader from './weekTimeGrid/RenderWeekHeader';
import RenderTimeGrid from './weekTimeGrid/RenderTimeGrid';
import ActivitySelector from '@/components/weekTimeGrid/ActivitySelector';

const WeeklyTimeGrid: React.FC = () => {
  const grid = useWeekGrid();

  return (
    <div className="relative overflow-hidden w-full">
      {/* ── Grid ── */}
      <div className="overflow-x-auto">
        <RenderWeekHeader weekStart={grid.selectedWeek} />
        <RenderTimeGrid
          gridRef={grid.gridRef}
          weekStart={grid.weekStart}
          visibleHours={grid.visibleHours}
          activities={grid.activities}
          sleepingHoursCollapsed={grid.sleepingHoursCollapsed}
          sleepingHoursStart={grid.sleepingHoursStart}
          sleepingHoursEnd={grid.sleepingHoursEnd}
          isCellSelected={grid.isCellSelected}
          isHourInSleepingHours={grid.isHourInSleepingHours}
          getActivityForDayAndHour={grid.getActivityForDayAndHour}
          onCellMouseDown={grid.handleCellMouseDown}
          onCellMouseEnter={grid.handleCellMouseEnter}
          onCellMouseUp={grid.handleCellMouseUp}
          onExpandSleepingHours={() => grid.setSleepingHoursCollapsed(false)}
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
        onClose={() => {
          grid.setLogActivityPosition(null);
          grid.setSelectedCells([]);
        }}
      />
    </div>
  );
};

export default WeeklyTimeGrid;