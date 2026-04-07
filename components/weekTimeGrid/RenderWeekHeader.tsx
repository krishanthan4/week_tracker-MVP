import React from 'react';
import { format, addDays, isSameDay } from 'date-fns';
import { DAYS } from '@/util/config';

interface RenderWeekHeaderProps {
  weekStart: Date;
  visibleDayIndices: number[];
}

const RenderWeekHeader: React.FC<RenderWeekHeaderProps> = React.memo(({ weekStart, visibleDayIndices }) => {
  const today = new Date();
  return (
    <div className="grid gap-0" style={{ gridTemplateColumns: `auto repeat(${visibleDayIndices.length}, 1fr)` }}>
      <div className="w-[75px]" />
      {visibleDayIndices.map((index) => {
        const date = addDays(weekStart, index);
        const isToday = isSameDay(date, today);
        return (
          <div
            key={index}
            className={`flex items-center justify-center gap-2 text-center py-1  ${isToday ? 'bg-[#252525]' : ''
              }`}
          >
            <div
              className={`text-xs ${isToday ? 'text-[#e6e6e6] font-medium' : 'text-[#999999]'
                }`}
            >
              {format(date, 'eee')}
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
});

RenderWeekHeader.displayName = 'RenderWeekHeader';

export default RenderWeekHeader;