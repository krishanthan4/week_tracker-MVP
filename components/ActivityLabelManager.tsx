"use client";
import React, { useState, useEffect, Fragment } from 'react';
import { HexColorPicker } from 'react-colorful';
import useActivityStore, { ActivityLabel } from '@/store/useActivityStore';
import { FaEdit, FaTrash, FaTimes, FaPlus } from 'react-icons/fa';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Dialog, Transition } from '@headlessui/react';
import { ConfirmationModal } from './ConfirmationModal';

interface ActivityLabelManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

const ActivityLabelManager: React.FC<ActivityLabelManagerProps> = ({ isOpen, onClose }) => {
  const { activityLabels, addActivityLabel, updateActivityLabel, removeActivityLabel, fetchActivities } = useActivityStore();
  const [isAddingLabel, setIsAddingLabel] = useState(false);
  const [isEditingLabel, setIsEditingLabel] = useState<string | null>(null);
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#4F46E5');
  const [newLabelCategory, setNewLabelCategory] = useState<ActivityLabel['category']>('productive');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const { user } = useAuth();

  const [deleteModalState, setDeleteModalState] = useState<{ isOpen: boolean, labelId: string, labelName: string }>({
    isOpen: false,
    labelId: '',
    labelName: ''
  });

  // Fetch labels when component mounts (only for authenticated users)
  useEffect(() => {
    if (user && isOpen) {
      fetchActivities();
    }
  }, [user, isOpen, fetchActivities]);

  const handleAddLabel = async () => {
    if (!newLabelName.trim()) {
      toast.error('Please enter a label name');
      return;
    }
    try {
      await addActivityLabel(newLabelName, newLabelColor, newLabelCategory);
      toast.success(`Label "${newLabelName}" added`);
      resetForm();
    } catch (error) {
      toast.error('Failed to add label');
      console.error(error);
    }
  };

  const handleUpdateLabel = async (id: string) => {
    if (!newLabelName.trim()) {
      toast.error('Please enter a label name');
      return;
    }
    try {
      await updateActivityLabel(id, { name: newLabelName, color: newLabelColor, category: newLabelCategory });
      toast.success('Label updated');
      resetForm();
    } catch (error) {
      toast.error('Failed to update label');
      console.error(error);
    }
  };

  const handleRemoveLabel = (id: string, name: string) => {
    setDeleteModalState({ isOpen: true, labelId: id, labelName: name });
  };

  const confirmRemoveLabel = async () => {
    const { labelId, labelName } = deleteModalState;
    try {
      await removeActivityLabel(labelId);
      toast.success(`"${labelName}" removed`);
    } catch (error) {
      toast.error('Failed to remove label');
      console.error(error);
    }
  };

  const startEditing = (label: ActivityLabel) => {
    setIsEditingLabel(label.id);
    setNewLabelName(label.name);
    setNewLabelColor(label.color);
    setNewLabelCategory(label.category || 'productive');
    setIsAddingLabel(false);
  };

  const resetForm = () => {
    setIsAddingLabel(false);
    setIsEditingLabel(null);
    setNewLabelName('');
    setNewLabelColor('#4F46E5');
    setNewLabelCategory('productive');
    setShowColorPicker(false);
  };

  // Ensure form resets if modal closes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  return (
    <>
      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative  z-50" onClose={onClose}>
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
                  {/* Header */}
                  <div className="flex justify-between items-center mb-6">
                    <Dialog.Title
                      as="h2"
                      className="text-lg font-semibold text-[#e6e6e6] tracking-tight"
                    >
                      Activity Labels
                    </Dialog.Title>
                    <button
                      onClick={onClose}
                      className="text-[#777] hover:text-[#e6e6e6] transition-colors p-1"
                    >
                      <FaTimes size={18} />
                    </button>
                  </div>

                  {/* Add / Edit Form */}
                  {(isAddingLabel || isEditingLabel) && (
                    <div className="mb-6 p-4 border border-[#2f2f2f] rounded-lg bg-[#1e1e1e]">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="text-sm font-medium text-[#e6e6e6]">
                          {isAddingLabel ? 'New Label' : 'Edit Label'}
                        </h3>
                        <button
                          className="text-[#777] hover:text-[#e6e6e6] transition-colors"
                          onClick={resetForm}
                        >
                          <FaTimes size={14} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-[#999999] mb-1">Label Name</label>
                          <input
                            type="text"
                            value={newLabelName}
                            onChange={(e) => setNewLabelName(e.target.value)}
                            placeholder="e.g. Deep Work"
                            className="w-full px-3 py-1.5 text-sm bg-[#252525] border border-[#3f3f3f] rounded focus:outline-none focus:border-[#555] text-[#e6e6e6] placeholder-[#666]"
                            autoFocus
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-[#999999] mb-1">Category</label>
                          <select
                            value={newLabelCategory || 'productive'}
                            onChange={(e) => setNewLabelCategory(e.target.value as ActivityLabel['category'])}
                            className="w-full px-3 py-1.5 text-sm bg-[#252525] border border-[#3f3f3f] rounded focus:outline-none focus:border-[#555] text-[#e6e6e6]"
                          >
                            <option value="sleep">Sleep</option>
                            <option value="productive">Productive</option>
                            <option value="less_productive">Less Productive</option>
                            <option value="wasted">Wasted</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-[#999999] mb-1">Color</label>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-7 h-7 rounded cursor-pointer border border-[#3f3f3f] shrink-0"
                              style={{ backgroundColor: newLabelColor }}
                              onClick={() => setShowColorPicker(!showColorPicker)}
                            />
                            <input
                              type="text"
                              value={newLabelColor}
                              onChange={(e) => setNewLabelColor(e.target.value)}
                              className=" px-3 w-full py-1.5 text-sm bg-[#252525] border border-[#3f3f3f] rounded focus:outline-none focus:border-[#555] text-[#e6e6e6] font-mono"
                            />
                          </div>

                          {showColorPicker && (
                            <div className="mt-2 relative z-20">
                              <div className="fixed inset-0" onClick={() => setShowColorPicker(false)} />
                              <div className="absolute">
                                <HexColorPicker color={newLabelColor} onChange={setNewLabelColor} />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex justify-end gap-2">
                        <button
                          onClick={resetForm}
                          className="px-3 py-1.5 text-xs text-[#999999] hover:text-[#e6e6e6] transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => isAddingLabel ? handleAddLabel() : (isEditingLabel && handleUpdateLabel(isEditingLabel))}
                          className="px-3 py-1.5 text-xs font-medium text-[#e6e6e6] bg-[#2f2f2f] hover:bg-[#3f3f3f] border border-[#3f3f3f] rounded transition-colors"
                        >
                          {isAddingLabel ? 'Add Label' : 'Update'}
                        </button>
                      </div>
                    </div>
                  )}

                  {!isAddingLabel && !isEditingLabel && (
                    <div className="mb-4">
                      <button
                        onClick={() => { setIsAddingLabel(true); setIsEditingLabel(null); }}
                        className="flex items-center justify-center gap-2 w-full py-2 text-xs font-medium text-[#e6e6e6] bg-[#2f2f2f] hover:bg-[#3f3f3f] border border-[#3f3f3f] rounded transition-colors"
                      >
                        <FaPlus className="text-[10px]" />
                        Add New Label
                      </button>
                    </div>
                  )}

                  {/* Label List */}
                  <div className="max-h-[300px] overflow-y-auto pr-2 sm:pb-0 pb-5 custom-scrollbar">
                    {activityLabels.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {activityLabels.map((label) => (
                          <div
                            key={label.id}
                            className="group flex items-center justify-between px-3 py-2 border border-[#2f2f2f] rounded-lg bg-[#1e1e1e] hover:border-[#3f3f3f] transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className="w-3.5 h-3.5 rounded-full shrink-0"
                                style={{ backgroundColor: label.color }}
                              />
                              <div className="flex flex-col">
                                <span className="text-sm text-[#e6e6e6] font-medium">{label.name}</span>
                                {label.category && (
                                  <span className="text-[10px] text-[#999999] capitalize">
                                    {label.category.replace('_', ' ')}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                className="p-1.5 text-[#777] hover:text-[#e6e6e6] transition-colors rounded-md hover:bg-[#2f2f2f]"
                                onClick={() => startEditing(label)}
                                title="Edit"
                              >
                                <FaEdit size={12} />
                              </button>
                              <button
                                className="p-1.5 text-[#777] hover:text-[#ff5656] transition-colors rounded-md hover:bg-[#3f1f1f]"
                                onClick={() => handleRemoveLabel(label.id, label.name)}
                                title="Delete"
                              >
                                <FaTrash size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      !isAddingLabel && (
                        <div className="py-6 text-center text-xs text-[#555]">
                          No labels yet. Click above to create one.
                        </div>
                      )
                    )}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>

      <ConfirmationModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmRemoveLabel}
        title="Delete Label"
        message={`Delete "${deleteModalState.labelName}" label? All activities using it will be removed.`}
        confirmText="Delete"
        isDestructive={true}
      />
    </>
  );
};

export default ActivityLabelManager;
