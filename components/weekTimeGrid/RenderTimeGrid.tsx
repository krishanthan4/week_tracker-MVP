import React from 'react';
import { format, addDays } from 'date-fns';
import { Activity, ActivityLabel } from '@/store/useActivityStore';
import CollapsedSleepingHoursBlock from './CollapsedSleepingHoursBlock';
import TimeCell from './TimeCell';
import CurrentTimeIndicator from './CurrentTimeIndicator';
import { formatTimeForDisplay } from '@/util/WeeklyTimeGridUtils';

interface RenderTimeGridProps {
    gridRef: React.RefObject<HTMLDivElement | null>;
    weekStart: Date;
    visibleSlots: { hour: number; minute: number }[];
    activities: Activity[];
    activityLabels: ActivityLabel[];
    sleepingHoursCollapsed: boolean;
    sleepingHoursStart: number;
    sleepingHoursEnd: number;
    isCellSelected: (day: string, hour: number, minute: number) => boolean;
    isHourInSleepingHours: (hour: number) => boolean;
    getActivityForTimeSlot: (day: string, hour: number, minute: number) => Activity | undefined;
    onCellMouseDown: (event: React.MouseEvent, day: string, hour: number, minute: number) => void;
    onCellMouseEnter: (day: string, hour: number, minute: number) => void;
    onCellMouseUp: () => void;
    onCellTouchStart: (event: React.TouchEvent, day: string, hour: number, minute: number) => void;
    onGridTouchMove: (event: React.TouchEvent) => void;
    onGridTouchEnd: () => void;
    onExpandSleepingHours: () => void;
    visibleDayIndices: number[];
}

const RenderTimeGrid: React.FC<RenderTimeGridProps> = ({
    gridRef,
    weekStart,
    visibleSlots,
    activities,
    activityLabels,
    sleepingHoursCollapsed,
    sleepingHoursStart,
    sleepingHoursEnd,
    isCellSelected,
    isHourInSleepingHours,
    getActivityForTimeSlot,
    onCellMouseDown,
    onCellMouseEnter,
    onCellMouseUp,
    onCellTouchStart,
    onGridTouchMove,
    onGridTouchEnd,
    onExpandSleepingHours,
    visibleDayIndices,
}) => {
    return (
        <div
            className="grid select-none border-t border-l border-[#2f2f2f] relative touch-none"
            style={{ gridTemplateColumns: `auto repeat(${visibleDayIndices.length}, 1fr)` }}
            ref={gridRef}
            onTouchMove={onGridTouchMove}
            onTouchEnd={onGridTouchEnd}
            onTouchCancel={onGridTouchEnd}
        >
            <CurrentTimeIndicator
                visibleSlots={visibleSlots}
                weekStart={weekStart}
                visibleDayIndices={visibleDayIndices}
            />
            {/* ── Hours column ── */}
            <div className="flex flex-col justify-between border-l border-[#2f2f2f]">
                {visibleSlots.map((slot) => (
                    <div
                        key={`${slot.hour}-${slot.minute}`}
                        className="text-right pr-3 py-[7.65px] border w-[75px] border-[#2f2f2f] h-8 flex items-center justify-end pointer-events-none"
                    >
                        <span className="text-xs text-[#ababab] font-medium">
                            {formatTimeForDisplay(slot.hour, slot.minute)}
                        </span>
                    </div>
                ))}

                {sleepingHoursCollapsed && (
                    <div
                        onClick={onExpandSleepingHours}
                        className="text-right cursor-pointer"
                    >
                        <CollapsedSleepingHoursBlock
                            onClick={onExpandSleepingHours}
                            startHour={sleepingHoursStart}
                            endHour={sleepingHoursEnd}
                        />
                    </div>
                )}
            </div>

            {/* ── Day columns ── */}
            {visibleDayIndices.map((dayIndex) => {
                const date = addDays(weekStart, dayIndex);
                const dayStr = format(date, 'yyyy-MM-dd');

                return (
                    <div key={dayStr} className="space-y-0 border-r border-[#2f2f2f]">
                        {visibleSlots.map((slot) => (
                            <TimeCell
                                key={`${dayStr}-${slot.hour}-${slot.minute}`}
                                day={dayStr}
                                hour={slot.hour}
                                minute={slot.minute}
                                activity={getActivityForTimeSlot(dayStr, slot.hour, slot.minute)}
                                activityLabels={activityLabels}
                                isSelected={isCellSelected(dayStr, slot.hour, slot.minute)}
                                isSleepingHour={isHourInSleepingHours(slot.hour)}
                                onMouseDown={onCellMouseDown}
                                onMouseEnter={onCellMouseEnter}
                                onMouseUp={onCellMouseUp}
                                onTouchStart={onCellTouchStart}
                            />
                        ))}

                        {sleepingHoursCollapsed && (
                            <div className="my-1">
                                <div
                                    className="h-10 bg-[#1e1e1e] cursor-pointer"
                                    onClick={onExpandSleepingHours}
                                />
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default RenderTimeGrid;