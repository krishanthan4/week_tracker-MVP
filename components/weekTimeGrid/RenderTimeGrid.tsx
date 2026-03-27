import React from 'react';
import { format, addDays } from 'date-fns';

import { Activity } from '@/store/useActivityStore';
import { DAYS } from '@/util/config';
import CollapsedSleepingHoursBlock from './CollapsedSleepingHoursBlock';
import TimeCell from './TimeCell';
import CurrentTimeIndicator from './CurrentTimeIndicator';

interface RenderTimeGridProps {
    gridRef: React.RefObject<HTMLDivElement | null>;
    weekStart: Date;
    visibleHours: number[];
    activities: Activity[];
    sleepingHoursCollapsed: boolean;
    sleepingHoursStart: number;
    sleepingHoursEnd: number;
    isCellSelected: (day: string, hour: number) => boolean;
    isHourInSleepingHours: (hour: number) => boolean;
    getActivityForDayAndHour: (day: string, hour: number) => Activity | undefined;
    onCellMouseDown: (event: React.MouseEvent, day: string, hour: number) => void;
    onCellMouseEnter: (day: string, hour: number) => void;
    onCellMouseUp: () => void;
    onExpandSleepingHours: () => void;
}

const RenderTimeGrid: React.FC<RenderTimeGridProps> = ({
    gridRef,
    weekStart,
    visibleHours,
    sleepingHoursCollapsed,
    sleepingHoursStart,
    sleepingHoursEnd,
    isCellSelected,
    isHourInSleepingHours,
    getActivityForDayAndHour,
    onCellMouseDown,
    onCellMouseEnter,
    onCellMouseUp,
    onExpandSleepingHours,
}) => {
    return (
        <div
            className="grid grid-cols-8 gap-0 select-none border-t border-l border-[#2f2f2f] relative"
            ref={gridRef}
        >
            <CurrentTimeIndicator
                visibleHours={visibleHours}
                weekStart={weekStart}
            />
            {/* ── Hours column ── */}
            <div className="flex flex-col justify-between border-x border-[#2f2f2f]">
                {visibleHours.map((hour) => (
                    <div
                        key={hour}
                        className="text-right pr-3 py-[7.65px] border-b border-[#2f2f2f] flex items-center justify-end pointer-events-none"
                    >
                        <span className="text-xs text-[#ababab] font-medium">
                            {hour === 0
                                ? '12 AM'
                                : hour < 12
                                    ? `${hour} AM`
                                    : hour === 12
                                        ? '12 PM'
                                        : `${hour - 12} PM`}
                        </span>
                    </div>
                ))}

                {sleepingHoursCollapsed && (
                    <div
                        onClick={onExpandSleepingHours}
                        className="text-right pr-2 cursor-pointer"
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
            {DAYS.map((_, dayIndex) => {
                const date = addDays(weekStart, dayIndex);
                const dayStr = format(date, 'yyyy-MM-dd');

                return (
                    <div key={dayStr} className="space-y-0 border-r border-[#2f2f2f]">
                        {visibleHours.map((hour) => (
                            <TimeCell
                                key={`${dayStr}-${hour}`}
                                day={dayStr}
                                hour={hour}
                                activity={getActivityForDayAndHour(dayStr, hour)}
                                isSelected={isCellSelected(dayStr, hour)}
                                isSleepingHour={isHourInSleepingHours(hour)}
                                onMouseDown={(event) => onCellMouseDown(event, dayStr, hour)}
                                onMouseEnter={() => onCellMouseEnter(dayStr, hour)}
                                onMouseUp={onCellMouseUp}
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