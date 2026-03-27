import React from 'react';
import { FaMoon } from 'react-icons/fa';
import useActivityStore, { Activity } from '@/store/useActivityStore';

interface TimeCellProps {
  day: string;
  hour: number;
  minute: number;
  activity: Activity | undefined;
  isSelected: boolean;
  isSleepingHour: boolean;
  onMouseDown: (event: React.MouseEvent) => void;
  onMouseEnter: () => void;
  onMouseUp: () => void;
}

const TimeCell: React.FC<TimeCellProps> = ({
  activity,
  isSelected,
  isSleepingHour,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
}) => {
  const activityLabels = useActivityStore((s) => s.activityLabels);
  const label = activity
    ? activityLabels.find((l) => l.id === activity.labelId)
    : null;

  return (
    <div
      className={[
        'group relative border-t border-[#2f2f2f] sm:w-[135px] w-[90px] h-8 cursor-pointer transition-colors',
        !label ? 'hover:bg-[#2c2c2c]' : '',
        isSelected ? 'ring-1 ring-[#e6e6e6]' : '',
        isSleepingHour ? 'bg-[#1e1e1e]' : '',
      ]
        .filter(Boolean)
        .join(' ')}

      onMouseDown={onMouseDown}
      onMouseEnter={onMouseEnter}
      onMouseUp={onMouseUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label && (
        <div className='m-1 h-[75%]'>
          <div className="h-full sm:w-[130px] w-[90px] mx-auto flex items-center justify-center text-white text-xs font-bold overflow-hidden relative">
            <div
              className="absolute inset-0 opacity-60 group-hover:opacity-40 transition-opacity"
              style={{
                backgroundColor: label.color,
                borderRadius: '5px'
              }}
            />
            <span className='relative z-10'>{activity?.note ? `${activity?.note} 📝` : label.name}</span>
          </div>

        </div>
      )}
      {isSleepingHour && !label && (
        <div className="h-full w-full flex items-center justify-center text-[#555] opacity-50">
          <FaMoon className="text-[10px]" />
        </div>
      )}
    </div>
  );
};

export default TimeCell;