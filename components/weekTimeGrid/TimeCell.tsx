import React from 'react';
import { FaMoon } from 'react-icons/fa';
import { Activity, ActivityLabel } from '@/store/useActivityStore';

interface TimeCellProps {
  day: string;
  hour: number;
  minute: number;
  activity: Activity | undefined;
  activityLabels: ActivityLabel[];
  isSelected: boolean;
  isSleepingHour: boolean;
  onMouseDown: (event: React.MouseEvent, day: string, hour: number, minute: number) => void;
  onMouseEnter: (day: string, hour: number, minute: number) => void;
  onMouseUp: () => void;
  onTouchStart: (event: React.TouchEvent, day: string, hour: number, minute: number) => void;
}

const TimeCell: React.FC<TimeCellProps> = React.memo(({
  day,
  hour,
  minute,
  activity,
  activityLabels,
  isSelected,
  isSleepingHour,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
  onTouchStart,
}) => {
  const label = activity
    ? activityLabels.find((l) => l.id === activity.labelId)
    : null;

  const truncateText = (text: string, length = 13) => {
    if (text.length > length) return text.slice(0, length) + '...';
    return text;
  };

  const backgroundStyle = React.useMemo((): React.CSSProperties => {
    let style: React.CSSProperties = { borderRadius: '5px' };

    if (activity?.components && activity.components.length > 1) {
      const gradientStops: string[] = [];
      let currentPercent = 0;
      for (const comp of activity.components) {
        const color = activityLabels.find(l => l.id === comp.labelId)?.color || '#333';
        gradientStops.push(`${color} ${currentPercent}%`);
        currentPercent += comp.percentage;
        gradientStops.push(`${color} ${currentPercent}%`);
      }
      style = {
        ...style,
        background: `linear-gradient(45deg, ${gradientStops.join(', ')})`
      };
    } else if (label) {
      style = {
        ...style,
        backgroundColor: label.color
      };
    }
    return style;
  }, [activity, label, activityLabels]);

  const titleText = activity?.note ? `${activity.note} 📝` : (label?.name || '');
  const displayText = titleText ? truncateText(titleText, 13) : '';

  return (
    <div
      data-day={day}
      data-hour={hour}
      data-minute={minute}
      className={[
        'group relative border-t border-[#2f2f2f] sm:w-[9em] min-w-[6em] w-auto h-8 cursor-pointer transition-colors',
        !label ? 'hover:bg-[#2c2c2c]' : '',
        isSelected ? 'ring-1 ring-[#e6e6e6]' : '',
        isSleepingHour ? 'bg-[#1e1e1e]' : '',
      ]
        .filter(Boolean)
        .join(' ')}

      onMouseDown={(e) => onMouseDown(e, day, hour, minute)}
      onMouseEnter={() => onMouseEnter(day, hour, minute)}
      onMouseUp={onMouseUp}
      onTouchStart={(e) => onTouchStart(e, day, hour, minute)}
    >
      {label && (
        <div className='m-[0.1rem] h-[80%]'>
          <div className="h-full w-[80%] mx-auto flex items-center justify-center text-white text-xs font-bold overflow-hidden relative">
            <div
              className="absolute inset-0 opacity-60 group-hover:opacity-40 transition-opacity"
              style={backgroundStyle}
            />
            <span className='relative z-10'>{displayText}</span>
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
});

TimeCell.displayName = 'TimeCell';

export default TimeCell;