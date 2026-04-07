"use client";
import React, { useState, useEffect, Fragment } from 'react';
import useActivityStore, { ActivityLabel } from '@/store/useActivityStore';
import { FaTimes, FaPlus } from 'react-icons/fa';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Dialog, Transition } from '@headlessui/react';
import { ConfirmationModal } from '../ConfirmationModal';
import { LabelForm } from './LabelForm';
import { LabelItem } from './LabelItem';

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
    }
  };

  const resetForm = () => {
    setIsAddingLabel(false);
    setIsEditingLabel(null);
    setNewLabelName('');
    setNewLabelColor('#4F46E5');
    setNewLabelCategory('productive');
    setShowColorPicker(false);
  };

  const startEditing = (label: ActivityLabel) => {
    setIsEditingLabel(label.id);
    setNewLabelName(label.name);
    setNewLabelColor(label.color);
    setNewLabelCategory(label.category || 'productive');
    setIsAddingLabel(false);
  };

  useEffect(() => {
    if (!isOpen) resetForm();
  }, [isOpen]);

  return (
    <>
      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={onClose}>
          <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-end md:items-center justify-center p-0 md:p-4 text-center">
              <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 translate-y-full md:scale-95 md:translate-y-0" enterTo="opacity-100 translate-y-0 md:scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 translate-y-0 md:scale-100" leaveTo="opacity-0 translate-y-full md:scale-95 md:translate-y-0">
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-t-3xl md:rounded-2xl bg-[#191919] border-t md:border border-[#2f2f2f] p-6 pb-14 md:pb-6 text-left align-middle shadow-xl transition-all">
                  <div className="flex justify-between items-center mb-6">
                    <Dialog.Title as="h2" className="text-lg font-semibold text-[#e6e6e6] tracking-tight">Activity Labels</Dialog.Title>
                    <button onClick={onClose} className="text-[#777] hover:text-[#e6e6e6] transition-colors p-1"><FaTimes size={18} /></button>
                  </div>

                  {(isAddingLabel || isEditingLabel) ? (
                    <LabelForm
                      isAdding={isAddingLabel}
                      isEditing={!!isEditingLabel}
                      name={newLabelName}
                      setName={setNewLabelName}
                      color={newLabelColor}
                      setColor={setNewLabelColor}
                      category={newLabelCategory}
                      setCategory={setNewLabelCategory}
                      showColorPicker={showColorPicker}
                      setShowColorPicker={setShowColorPicker}
                      onCancel={resetForm}
                      onSubmit={() => isAddingLabel ? handleAddLabel() : handleUpdateLabel(isEditingLabel!)}
                    />
                  ) : (
                    <div className="mb-4">
                      <button
                        onClick={() => setIsAddingLabel(true)}
                        className="flex items-center justify-center gap-2 w-full py-2.5 text-xs font-medium text-[#e6e6e6] bg-[#2f2f2f] hover:bg-[#3f3f3f] border border-[#3f3f3f] rounded-lg transition-colors"
                      >
                        <FaPlus className="text-[10px]" /> Add New Label
                      </button>
                    </div>
                  )}

                  <div className="max-h-[350px] sm:pb-0 pb-5 overflow-y-auto pr-1 overflow-x-hidden custom-scrollbar">
                    {activityLabels.length > 0 ? (
                      <div className="flex flex-col gap-2.5">
                        {activityLabels.map((label) => (
                          <LabelItem
                            key={label.id}
                            label={label}
                            onEdit={startEditing}
                            onRemove={(id, name) => setDeleteModalState({ isOpen: true, labelId: id, labelName: name })}
                          />
                        ))}
                      </div>
                    ) : (
                      !isAddingLabel && <div className="py-10 text-center text-xs text-[#555]">No labels yet. Click above to create one.</div>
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
        onConfirm={async () => {
          try {
            await removeActivityLabel(deleteModalState.labelId);
            toast.success(`"${deleteModalState.labelName}" removed`);
          } catch (error) {
            toast.error('Failed to remove label');
          }
        }}
        title="Delete Label"
        message={`Delete "${deleteModalState.labelName}" label? All activities using it will be removed.`}
        confirmText="Delete"
        isDestructive={true}
      />
    </>
  );
};

export default ActivityLabelManager;
