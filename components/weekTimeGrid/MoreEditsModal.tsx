import React, { useState, useEffect, useRef, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { FaTimes, FaPlus, FaTrash } from 'react-icons/fa';
import useActivityStore, { Activity, ActivityComponent } from '@/store/useActivityStore';

interface MoreEditsModalProps {
    isOpen: boolean;
    onClose: () => void;
    activity: Activity | undefined;
    day: string;
    hour: number;
    minute: number;
}

const MoreEditsModal: React.FC<MoreEditsModalProps> = ({ isOpen, onClose, activity, day, hour, minute }) => {
    const { activityLabels, updateActivity, addActivity } = useActivityStore();
    const [localComponents, setLocalComponents] = useState<ActivityComponent[]>([]);
    const ribbonRef = useRef<HTMLDivElement>(null);
    const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
    const [localNote, setLocalNote] = useState<string>('');

    useEffect(() => {
        if (isOpen) {
            if (activity) {
                if (activity.components && activity.components.length > 0) {
                    setLocalComponents([...activity.components]);
                } else {
                    setLocalComponents([{ labelId: activity.labelId, percentage: 100 }]);
                }
                setLocalNote(activity.note || '');
            } else {
                setLocalComponents([]);
                setLocalNote('');
            }
        }
    }, [isOpen, activity]);

    const primaryLabel = activity ? activityLabels.find(l => l.id === activity.labelId) : null;
    // const fullTitle = activity?.note ? activity.note : (primaryLabel?.name || 'Empty Cell');

    const handleAddComponent = (labelId: string) => {
        if (localComponents.length >= 4) return;

        // Auto-balance percentages
        const newCount = localComponents.length + 1;
        const balancedPercentage = Math.floor(100 / newCount);
        let remainder = 100 - (balancedPercentage * newCount);

        const newComponents = localComponents.map(c => ({
            ...c,
            percentage: balancedPercentage + (remainder > 0 ? (remainder--, 1) : 0)
        }));

        newComponents.push({
            labelId,
            percentage: balancedPercentage + (remainder > 0 ? 1 : 0)
        });

        setLocalComponents(newComponents);
    };

    const handleRemoveComponent = (index: number) => {
        const removing = localComponents[index];
        const newComponents = localComponents.filter((_, i) => i !== index);

        if (newComponents.length > 0) {
            // Give its percentage to the first remaining component
            newComponents[0].percentage += removing.percentage;
        }

        setLocalComponents(newComponents);
    };

    const handleDragStart = (e: React.MouseEvent, index: number) => {
        e.preventDefault();
        setDraggingIdx(index);
    };

    useEffect(() => {
        if (draggingIdx === null) return;

        const handleMouseMove = (e: MouseEvent) => {
            if (!ribbonRef.current) return;
            const rect = ribbonRef.current.getBoundingClientRect();
            let clickX = e.clientX - rect.left;
            clickX = Math.max(0, Math.min(clickX, rect.width));

            const percentageAtCursor = Math.round((clickX / rect.width) * 100);

            // Recalculate bounds based on previous elements
            let prevSum = 0;
            for (let i = 0; i < draggingIdx; i++) {
                prevSum += localComponents[i].percentage;
            }

            const p1 = localComponents[draggingIdx];
            const p2 = localComponents[draggingIdx + 1];
            const sumOfTwo = p1.percentage + p2.percentage;

            let newP1 = percentageAtCursor - prevSum;
            const MIN_PERCENT = 5;

            newP1 = Math.max(MIN_PERCENT, Math.min(newP1, sumOfTwo - MIN_PERCENT));
            const newP2 = sumOfTwo - newP1;

            const newComponents = [...localComponents];
            newComponents[draggingIdx] = { ...p1, percentage: newP1 };
            newComponents[draggingIdx + 1] = { ...p2, percentage: newP2 };

            setLocalComponents(newComponents);
        };

        const handleMouseUp = () => {
            setDraggingIdx(null);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [draggingIdx, localComponents]);

    const handleSave = async () => {
        if (!activity) {
            if (localComponents.length > 0) {
                const d = new Date(day);
                d.setHours(hour, minute, 0, 0);
                await addActivity(d, hour, minute, localComponents[0].labelId, localNote, localComponents.length > 1 ? localComponents : undefined);
            }
        } else {
            await updateActivity(activity.id, {
                components: localComponents.length > 1 ? localComponents : undefined,
                labelId: localComponents.length > 0 ? localComponents[0].labelId : activity.labelId,
                note: localNote
            });
        }
        onClose();
    };

    const getBackgroundColor = (labelId: string) => {
        return activityLabels.find(l => l.id === labelId)?.color || '#333';
    };
    const getLabelName = (labelId: string) => {
        return activityLabels.find(l => l.id === labelId)?.name || 'Unknown';
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex min-h-full items-end md:items-center justify-center p-0 md:p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-t-3xl md:rounded-2xl bg-[#191919] border-t md:border border-[#2f2f2f] p-6 pb-12 md:pb-6 text-left align-middle shadow-xl transition-all">
                                <div className="flex justify-between items-center mb-4">
                                    <Dialog.Title as="h3" className="text-lg font-semibold text-[#e6e6e6]">
                                        Activity Details
                                    </Dialog.Title>
                                    <button onClick={onClose} className="text-[#888] hover:text-[#e6e6e6]">
                                        <FaTimes />
                                    </button>
                                </div>

                                <div className="mb-6">
                                    <p className="text-sm text-[#999999] mb-1">Full Note/Title:</p>
                                    <input
                                        type="text"
                                        value={localNote}
                                        onChange={(e) => setLocalNote(e.target.value)}
                                        placeholder={primaryLabel?.name || 'Enter activity note...'}
                                        className="w-full p-3 bg-[#252525] rounded-lg border border-[#3f3f3f] text-[#e6e6e6] text-sm focus:outline-none focus:border-[#555]"
                                    />
                                </div>

                                {localComponents.length > 0 && (
                                    <div className="mb-6">
                                        <p className="text-sm text-[#999999] mb-2">Split Allocation Ribbon:</p>
                                        <div
                                            ref={ribbonRef}
                                            className="h-8 rounded overflow-hidden flex relative select-none w-full border border-[#3f3f3f]"
                                        >
                                            {localComponents.map((comp, idx) => (
                                                <Fragment key={idx}>
                                                    <div
                                                        style={{ width: `${comp.percentage}%`, backgroundColor: getBackgroundColor(comp.labelId) }}
                                                        className="h-full flex items-center justify-center relative group"
                                                    >
                                                        <span className="text-[10px] text-white font-bold drop-shadow-md">
                                                            {comp.percentage}%
                                                        </span>
                                                    </div>
                                                    {idx < localComponents.length - 1 && (
                                                        <div
                                                            className="w-2 h-full bg-white/20 hover:bg-white cursor-col-resize z-10 absolute flex items-center justify-center"
                                                            style={{ left: `calc(${localComponents.slice(0, idx + 1).reduce((s, c) => s + c.percentage, 0)}% - 4px)` }}
                                                            onMouseDown={(e) => handleDragStart(e, idx)}
                                                        />
                                                    )}
                                                </Fragment>
                                            ))}
                                        </div>

                                        <div className="mt-4 space-y-2">
                                            {localComponents.map((comp, idx) => (
                                                <div key={idx} className="flex items-center justify-between p-2 bg-[#252525] rounded border border-[#3f3f3f]">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getBackgroundColor(comp.labelId) }} />
                                                        <span className="text-sm text-[#e6e6e6]">{getLabelName(comp.labelId)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-4">
                                                        <span className="text-xs text-[#999]">{comp.percentage}%</span>
                                                        {localComponents.length > 1 && (
                                                            <button onClick={() => handleRemoveComponent(idx)} className="text-[#ff5656] hover:text-[#ff7f7f] p-1">
                                                                <FaTrash size={12} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {localComponents.length < 4 && (
                                    <div className="mb-4">
                                        <p className="text-xs text-[#999] mb-2">Add Sub-Activity to Split Block (Max 4):</p>
                                        <div className="flex flex-wrap gap-2">
                                            {activityLabels.filter(l => !localComponents.some(c => c.labelId === l.id)).map(label => (
                                                <button
                                                    key={label.id}
                                                    onClick={() => handleAddComponent(label.id)}
                                                    className="flex items-center gap-1 px-2 py-1 bg-[#252525] border border-[#3f3f3f] rounded text-xs text-[#e6e6e6] hover:bg-[#333]"
                                                >
                                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: label.color }} />
                                                    {label.name} <FaPlus size={8} className="ml-1" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-end gap-2 mt-6 sm:pb-0 pb-5">
                                    <button onClick={onClose} className="px-4 py-2 text-sm text-[#999] hover:text-[#e6e6e6]">
                                        Cancel
                                    </button>
                                    <button onClick={handleSave} className="px-4 py-2 text-sm bg-[#555] hover:bg-[#666] text-white rounded">
                                        Save Changes
                                    </button>
                                </div>

                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition >
    );
};

export default MoreEditsModal;
