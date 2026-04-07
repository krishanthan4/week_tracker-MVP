'use client';

import React from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { ActivityLabel } from '@/store/useActivityStore';

interface LabelItemProps {
    label: ActivityLabel;
    onEdit: (label: ActivityLabel) => void;
    onRemove: (id: string, name: string) => void;
}

export const LabelItem: React.FC<LabelItemProps> = ({ label, onEdit, onRemove }) => {
    return (
        <div className="group flex items-center justify-between px-3 py-2 border border-[#2f2f2f] rounded-lg bg-[#1e1e1e] hover:border-[#3f3f3f] transition-colors">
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

            <div className="flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    className="p-1.5 text-[#777] hover:text-[#e6e6e6] transition-colors rounded-md hover:bg-[#2f2f2f]"
                    onClick={() => onEdit(label)}
                    title="Edit"
                >
                    <FaEdit size={12} />
                </button>
                <button
                    className="p-1.5 text-[#777] hover:text-[#ff5656] transition-colors rounded-md hover:bg-[#3f1f1f]"
                    onClick={() => onRemove(label.id, label.name)}
                    title="Delete"
                >
                    <FaTrash size={12} />
                </button>
            </div>
        </div>
    );
};
