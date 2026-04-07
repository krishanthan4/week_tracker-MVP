import React, { useState, useEffect } from 'react';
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
    onClear: () => void;
    onEdit?: () => void;
    onClose: () => void;
    isMobile?: boolean;
}

const ActivitySelector: React.FC<ActivitySelectorProps> = ({
    position,
    selectedCells,
    activityLabels,
    cellText,
    onTextChange,
    onLabelSelect,
    onClear,
    onEdit,
    onClose,
    isMobile = false,
}) => {
    if (!position || selectedCells.length === 0) return null;

    const isNearRight = position.x > (typeof window !== 'undefined' ? window.innerWidth - 300 : 800);
    const isNearBottom = position.y > (typeof window !== 'undefined' ? window.innerHeight - 250 : 600);

    const content = (
        <React.Fragment>
            {/* Header */}
            <div className="mb-3 flex justify-between items-center">
                <Button
                    className="flex items-center gap-1 cursor-pointer text-[#999999] hover:text-[#e6e6e6]"
                    onClick={onClose}
                >
                    <IoClose className="text-lg" />
                </Button>
                <p className="md:text-sm text-[10px] font-medium">
                    Log Activity ({selectedCells.length} slot{selectedCells.length > 1 ? 's' : ''})
                </p>
            </div>

            {/* Label chips */}
            <div className="flex flex-col md:flex-row flex-wrap gap-2 mb-3 ">
                {activityLabels.map((label) => (
                    <button
                        key={label.id}
                        className="group relative px-2.5 sm:py-1 sm:w-auto w-[70%] py-2 mx-auto rounded text-white text-[10px] font-bold overflow-hidden"
                        onClick={() => onLabelSelect(label.id)}
                    >
                        {/* Dynamic background with independent opacity */}
                        <div
                            className="absolute inset-0 z-0 opacity-70 group-hover:opacity-40 transition-opacity"
                            style={{ backgroundColor: label.color }}
                        />
                        <span className="relative z-10">{label.name}</span>
                    </button>
                ))}

                {/* Edit option */}
                {onEdit && selectedCells.length === 1 && (
                    <button
                        className="px-2.5 sm:py-1 sm:w-auto w-[70%] py-2 mx-auto rounded bg-[#3f3f3f] hover:bg-[#555] text-white text-[10px] font-bold transition-colors border border-[#555]"
                        onClick={onEdit}
                    >
                        Edit Splits
                    </button>
                )}

                {/* Clear option */}
                <button
                    className="px-2.5 sm:py-1 sm:w-auto w-[70%] py-2 mx-auto rounded bg-[#333] hover:bg-[#444] text-[#aaa] hover:text-white text-[10px] font-bold transition-colors border border-[#444]"
                    onClick={onClear}
                >
                    Clear
                </button>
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
                autoFocus={!isMobile}
            />
        </React.Fragment>
    );

    if (isMobile) {
        return (
            <div id="activity-selector-mobile" className="fixed inset-0 z-[100] flex flex-col justify-end">
                <div
                    className="absolute inset-0 bg-black/60"
                    onClick={onClose}
                    onTouchEnd={onClose}
                />
                <div
                    className="relative bg-[#191919] w-full rounded-t-3xl border-t border-[#3f3f3f] p-5 pb-12 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]"
                    onClick={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                >
                    {content}
                </div>
            </div>
        );
    }

    return (
        <div
            id="activity-selector-desktop"
            className="fixed bg-[#252525] max-w-[300px] p-4 rounded-lg shadow-2xl border border-[#3f3f3f] w-auto z-50 text-[#e6e6e6]"
            style={{
                top: position.y,
                left: position.x,
                transform: `
                    ${isNearRight ? 'translateX(-100%) translateX(-20px)' : 'translateX(20px)'} 
                    ${isNearBottom ? 'translateY(-100%) translateY(-20px)' : 'translateY(10px)'}
                `
            }}
        >
            {content}
        </div>
    );
};

export default ActivitySelector;
