'use client';

import React from 'react';
import { HexColorPicker } from 'react-colorful';
import { FaTimes } from 'react-icons/fa';
import { ActivityLabel } from '@/store/useActivityStore';

interface LabelFormProps {
    isAdding: boolean;
    isEditing: boolean;
    name: string;
    setName: (name: string) => void;
    color: string;
    setColor: (color: string) => void;
    category: ActivityLabel['category'];
    setCategory: (cat: ActivityLabel['category']) => void;
    showColorPicker: boolean;
    setShowColorPicker: (show: boolean) => void;
    onCancel: () => void;
    onSubmit: () => void;
}

export const LabelForm: React.FC<LabelFormProps> = ({
    isAdding,
    isEditing,
    name,
    setName,
    color,
    setColor,
    category,
    setCategory,
    showColorPicker,
    setShowColorPicker,
    onCancel,
    onSubmit
}) => {
    return (
        <div className="mb-6 p-4 border border-[#2f2f2f] rounded-lg bg-[#1e1e1e]">
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-medium text-[#e6e6e6]">
                    {isAdding ? 'New Label' : 'Edit Label'}
                </h3>
                <button className="text-[#777] hover:text-[#e6e6e6] transition-colors" onClick={onCancel}>
                    <FaTimes size={14} />
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs text-[#999999] mb-1">Label Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Deep Work"
                        className="w-full px-3 py-1.5 text-sm bg-[#252525] border border-[#3f3f3f] rounded focus:outline-none focus:border-[#555] text-[#e6e6e6] placeholder-[#666]"
                        autoFocus
                    />
                </div>

                <div>
                    <label className="block text-xs text-[#999999] mb-1">Category</label>
                    <select
                        value={category || 'productive'}
                        onChange={(e) => setCategory(e.target.value as ActivityLabel['category'])}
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
                            style={{ backgroundColor: color }}
                            onClick={() => setShowColorPicker(!showColorPicker)}
                        />
                        <input
                            type="text"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                            className=" px-3 w-full py-1.5 text-sm bg-[#252525] border border-[#3f3f3f] rounded focus:outline-none focus:border-[#555] text-[#e6e6e6] font-mono"
                        />
                    </div>

                    {showColorPicker && (
                        <div className="mt-2 relative z-20">
                            <div className="fixed inset-0" onClick={() => setShowColorPicker(false)} />
                            <div className="absolute">
                                <HexColorPicker color={color} onChange={setColor} />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-3 flex justify-end gap-2">
                <button onClick={onCancel} className="px-3 py-1.5 text-xs text-[#999999] hover:text-[#e6e6e6] transition-colors">
                    Cancel
                </button>
                <button
                    onClick={onSubmit}
                    className="px-3 py-1.5 text-xs font-medium text-[#e6e6e6] bg-[#2f2f2f] hover:bg-[#3f3f3f] border border-[#3f3f3f] rounded transition-colors"
                >
                    {isAdding ? 'Add Label' : 'Update'}
                </button>
            </div>
        </div>
    );
};
