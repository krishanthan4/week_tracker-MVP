import React from 'react';
import { format, addDays, isSameDay } from 'date-fns';
import { DAYS } from '@/util/config';

interface RenderWeekHeaderProps {
  weekStart: Date;
}

const RenderWeekHeader: React.FC<RenderWeekHeaderProps> = ({ weekStart }) => {
  return (
    <div className="grid grid-cols-8 gap-0 border-l border-[#2f2f2f] mb-1">
      <div className="border-b border-[#2f2f2f]" />
      {DAYS.map((day, index) => {
        const date = addDays(weekStart, index);
        const isToday = isSameDay(date, new Date());
        return (
          <div
            key={day}
            className={`flex items-center justify-center gap-2 text-center py-1 border-b border-[#2f2f2f] ${isToday ? 'bg-[#252525]' : ''
              }`}
          >
            <div
              className={`text-xs ${isToday ? 'text-[#e6e6e6] font-medium' : 'text-[#999999]'
                }`}
            >
              {day.substring(0, 3)}
            </div>
            <div
              className={`text-[13px] font-medium ${isToday
                ? 'text-[#e6e6e6] bg-[#ff5656] rounded-lg w-5 h-5 flex items-center justify-center'
                : 'text-[#e6e6e6]'
                }`}
            >
              {format(date, 'd')}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default RenderWeekHeader;