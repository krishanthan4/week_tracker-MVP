import { format, addDays } from 'date-fns';
import CollapsedSleepingHoursBlock from "./CollapsedSleepingHoursBlock";
import TimeCell from './TimeCell';
import { DAYS } from '@/util/config';

const RenderTimeGrid = ({ visibleHours, activities, sleepingHoursCollapsed, sleepingHoursStart, sleepingHoursEnd, handleCellMouseDown, handleCellMouseEnter, handleCellMouseUp, getActivityForDayAndHour, isHourInSleepingHours, isCellSelected, weekStart, gridRef, setSleepingHoursCollapsed }: { visibleHours: number[], activities: any[], sleepingHoursCollapsed: boolean, sleepingHoursStart: number, sleepingHoursEnd: number, handleCellMouseDown: (event: React.MouseEvent, day: string, hour: number) => void, handleCellMouseEnter: (day: string, hour: number) => void, handleCellMouseUp: () => void, getActivityForDayAndHour: (day: string, hour: number, activities: any[]) => any, isHourInSleepingHours: (hour: number) => boolean, isCellSelected: (day: string, hour: number) => boolean, weekStart: Date, gridRef: React.RefObject<HTMLDivElement | null>, setSleepingHoursCollapsed: (collapsed: boolean) => void }) => {
    return (
        <div
            className="grid grid-cols-8 gap-0 select-none border-t border-l border-[#2f2f2f]"
            ref={gridRef}
        >
            {/* Hours column */}
            <div className="space-y-0">
                {visibleHours.map((hour) => (
                    <div key={hour} className="text-right pr-3 -mt-3 h-8 flex items-start justify-end pointer-events-none">
                        <span className="text-[10px] text-[#777777] font-medium">{hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}</span>
                    </div>
                ))}

                {/* Add collapsed sleeping hours indicator when collapsed */}
                {sleepingHoursCollapsed && (
                    <div
                        onClick={() => setSleepingHoursCollapsed(false)}
                        className="text-right pr-2 cursor-pointer"
                    >
                        <CollapsedSleepingHoursBlock
                            onClick={() => setSleepingHoursCollapsed(false)}
                            startHour={sleepingHoursStart}
                            endHour={sleepingHoursEnd}
                        />
                    </div>
                )}
            </div>

            {/* Days columns */}
            {DAYS.map((_, dayIndex) => {
                const date = addDays(weekStart, dayIndex);
                const dayStr = format(date, 'yyyy-MM-dd');

                return (
                    <div key={dayStr} className="space-y-0 border-r border-[#2f2f2f]">
                        {visibleHours.map((hour) => {
                            const activity = getActivityForDayAndHour(dayStr, hour, activities);
                            const isSleepingHour = isHourInSleepingHours(hour);

                            return (
                                <TimeCell
                                    key={`${dayStr}-${hour}`}
                                    day={dayStr}
                                    hour={hour}
                                    activity={activity}
                                    isSelected={isCellSelected(dayStr, hour)}
                                    isSleepingHour={isSleepingHour}
                                    onMouseDown={(event) => handleCellMouseDown(event, dayStr, hour)}
                                    onMouseEnter={() => handleCellMouseEnter(dayStr, hour)}
                                    onMouseUp={handleCellMouseUp}
                                />
                            );
                        })}

                        {/* Add collapsed sleeping hours block when collapsed */}
                        {sleepingHoursCollapsed && (
                            <div className="my-1">
                                <div
                                    className="h-10 bg-[#1e1e1e] cursor-pointer"
                                    onClick={() => setSleepingHoursCollapsed(false)}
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