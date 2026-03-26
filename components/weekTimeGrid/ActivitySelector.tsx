import React from 'react';
import { FaRegWindowClose } from 'react-icons/fa';
import { ActivityLabel } from '@/store/useActivityStore';
import { CellSelection } from '@/types/weekGrid';
import { Button } from '@headlessui/react';
import { IoClose } from 'react-icons/io5';

interface ActivitySelectorProps {
    position: { x: number; y: number } | null;
    selectedCells: CellSelection[];
    activityLabels: ActivityLabel[];
    cellText: string;
    onTextChange: (text: string) => void;
    onLabelSelect: (labelId: string) => void;
    onClose: () => void;
}

const ActivitySelector: React.FC<ActivitySelectorProps> = ({
    position,
    selectedCells,
    activityLabels,
    cellText,
    onTextChange,
    onLabelSelect,
    onClose,
}) => {
    if (!position || selectedCells.length === 0) return null;

    return (
        <div
            id="activity-selector"
            className="fixed bg-[#252525] p-4 rounded-lg shadow-2xl border border-[#3f3f3f] w-[22rem] z-50 text-[#e6e6e6]"
            style={{ top: position.y, left: position.x }}
        >
            {/* Header */}
            <div className="mb-3 flex justify-between items-center">
                <h3 className="text-sm font-medium">
                    Log Activity ({selectedCells.length} slot{selectedCells.length > 1 ? 's' : ''})
                </h3>
                <Button
                    className="flex items-center gap-1 cursor-pointer text-[#999999] hover:text-[#e6e6e6]"
                    onClick={onClose}
                >
                    <IoClose className="text-lg" />
                </Button>
            </div>

            {/* Label chips */}
            <div className="flex flex-wrap gap-2 mb-3">
                {activityLabels.map((label) => (
                    <button
                        key={label.id}
                        className="px-2 py-1 rounded text-white text-[10px] font-medium hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: label.color }}
                        onClick={() => onLabelSelect(label.id)}
                    >
                        {label.name}
                    </button>
                ))}
            </div>

            {/* Note input */}
            <input
                type="text"
                placeholder="Add a note…"
                value={cellText}
                onChange={(e) => onTextChange(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && activityLabels.length > 0) {
                        onLabelSelect(activityLabels[0].id);
                    }
                }}
                className="w-full px-3 py-1.5 text-sm bg-[#1e1e1e] border border-[#3f3f3f] rounded focus:outline-none focus:border-[#555] text-[#e6e6e6] placeholder-[#777]"
                autoFocus
            />
        </div>
    );
};

export default ActivitySelector;
