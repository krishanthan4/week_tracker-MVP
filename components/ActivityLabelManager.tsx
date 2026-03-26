"use client";
import React, { useState, useEffect } from 'react';
import { HexColorPicker } from 'react-colorful';
import useActivityStore, { ActivityLabel } from '@/store/useActivityStore';
import { FaEdit, FaTrash, FaTimes, FaPlus } from 'react-icons/fa';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const ActivityLabelManager: React.FC = () => {
  const { activityLabels, addActivityLabel, updateActivityLabel, removeActivityLabel, fetchActivities } = useActivityStore();
  const [isAddingLabel, setIsAddingLabel] = useState(false);
  const [isEditingLabel, setIsEditingLabel] = useState<string | null>(null);
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#4F46E5');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const { user } = useAuth();

  // Fetch labels when component mounts (only for authenticated users)
  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [user]);

  const handleAddLabel = async () => {
    if (!newLabelName.trim()) {
      toast.error('Please enter a label name');
      return;
    }
    try {
      await addActivityLabel(newLabelName, newLabelColor);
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
      await updateActivityLabel(id, { name: newLabelName, color: newLabelColor });
      toast.success('Label updated');
      resetForm();
    } catch (error) {
      toast.error('Failed to update label');
      console.error(error);
    }
  };

  const handleRemoveLabel = async (id: string, name: string) => {
    if (confirm(`Delete "${name}" label? All activities using it will be removed.`)) {
      try {
        await removeActivityLabel(id);
        toast.success(`"${name}" removed`);
      } catch (error) {
        toast.error('Failed to remove label');
        console.error(error);
      }
    }
  };

  const startEditing = (label: ActivityLabel) => {
    setIsEditingLabel(label.id);
    setNewLabelName(label.name);
    setNewLabelColor(label.color);
    setIsAddingLabel(false);
  };

  const resetForm = () => {
    setIsAddingLabel(false);
    setIsEditingLabel(null);
    setNewLabelName('');
    setNewLabelColor('#4F46E5');
    setShowColorPicker(false);
  };

  return (
    <div className="mt-4">
      {/* Header */}
      <div className="mb-3 flex justify-between items-center">
        <h2 className="text-sm font-medium text-[#999999] uppercase tracking-widest">
          Activity Labels
        </h2>

        {!isAddingLabel && !isEditingLabel && (
          <button
            onClick={() => { setIsAddingLabel(true); setIsEditingLabel(null); }}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#e6e6e6] bg-[#2f2f2f] hover:bg-[#3f3f3f] border border-[#3f3f3f] rounded transition-colors"
          >
            <FaPlus className="text-[10px]" />
            Add Label
          </button>
        )}
      </div>

      {/* Add / Edit Form */}
      {(isAddingLabel || isEditingLabel) && (
        <div className="mb-4 p-4 border border-[#2f2f2f] rounded-lg bg-[#1e1e1e]">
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
              <label className="block text-xs text-[#999999] mb-1">Color</label>
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded cursor-pointer border border-[#3f3f3f] flex-shrink-0"
                  style={{ backgroundColor: newLabelColor }}
                  onClick={() => setShowColorPicker(!showColorPicker)}
                />
                <input
                  type="text"
                  value={newLabelColor}
                  onChange={(e) => setNewLabelColor(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-sm bg-[#252525] border border-[#3f3f3f] rounded focus:outline-none focus:border-[#555] text-[#e6e6e6] font-mono"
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

      {/* Label List */}
      {activityLabels.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {activityLabels.map((label) => (
            <div
              key={label.id}
              className="group flex items-center gap-2 pl-2 pr-1.5 py-1 border border-[#2f2f2f] rounded-full bg-[#1e1e1e] hover:border-[#3f3f3f] transition-colors"
            >
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: label.color }}
              />
              <span className="text-xs text-[#cccccc]">{label.name}</span>
              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  className="p-1 text-[#777] hover:text-[#e6e6e6] transition-colors"
                  onClick={() => startEditing(label)}
                  title="Edit"
                >
                  <FaEdit size={10} />
                </button>
                <button
                  className="p-1 text-[#777] hover:text-red-400 transition-colors"
                  onClick={() => handleRemoveLabel(label.id, label.name)}
                  title="Delete"
                >
                  <FaTrash size={10} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        !isAddingLabel && (
          <div className="py-6 text-center text-xs text-[#555]">
            No labels yet — click <span className="text-[#777]">Add Label</span> to create one.
          </div>
        )
      )}
    </div>
  );
};

export default ActivityLabelManager;
