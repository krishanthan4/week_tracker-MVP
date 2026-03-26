import React from 'react';
import { FaMoon } from 'react-icons/fa';
import useActivityStore, { Activity } from '@/store/useActivityStore';

interface TimeCellProps {
  day: string;
  hour: number;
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
        'border-t border-[#2f2f2f] border-r h-8 cursor-pointer transition-colors',
        !label ? 'hover:bg-[#2c2c2c]' : '',
        isSelected ? 'ring-1 ring-[#e6e6e6]' : '',
        isSleepingHour ? 'bg-[#1e1e1e]' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        backgroundColor: label
          ? label.color
          : isSelected
            ? 'rgba(230, 230, 230, 0.1)'
            : isSleepingHour
              ? '#1e1e1e'
              : 'transparent',
        opacity: label ? (isSelected ? 0.9 : 0.8) : 1,
      }}
      onMouseDown={onMouseDown}
      onMouseEnter={onMouseEnter}
      onMouseUp={onMouseUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label && (
        <div className="h-full w-full flex items-center justify-center text-white text-xs font-bold">
          {label.name}
          {activity?.note && <span className="ml-1">📝</span>}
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