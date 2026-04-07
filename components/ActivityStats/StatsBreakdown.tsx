'use client';

import React from 'react';
import { ActivityLabel } from '@/store/useActivityStore';

interface StatEntry {
    label: ActivityLabel;
    hours: number;
    percentage: number;
}

interface StatsBreakdownProps {
    stats: StatEntry[];
    categoryStats: {
        productive: number;
        sleep: number;
        less_productive: number;
        wasted: number;
    };
    totalHours: number;
}

export const StatsBreakdown: React.FC<StatsBreakdownProps> = ({ stats, categoryStats, totalHours }) => {
    return (
        <div className="space-y-4 pl-0 md:pl-6 border-l-0 md:border-l border-[#2f2f2f]">
            <h3 className="text-[10px] font-bold text-[#666] uppercase tracking-widest mb-4">
                Category Breakdown
            </h3>

            <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                    { label: 'Productive', value: categoryStats.productive, color: '#10B981' },
                    { label: 'Sleep', value: categoryStats.sleep, color: '#6366F1' },
                    { label: 'Casual', value: categoryStats.less_productive, color: '#F59E0B' },
                    { label: 'Wasted', value: categoryStats.wasted, color: '#EF4444' }
                ].map(cat => (
                    <div key={cat.label} className="bg-[#252525] p-3 rounded-lg border border-[#2f2f2f]">
                        <span className="text-[10px] text-[#888] block mb-1">{cat.label}</span>
                        <span className="text-sm font-semibold text-[#e6e6e6]">{cat.value.toFixed(1)}h</span>
                    </div>
                ))}
            </div>

            <h3 className="text-[10px] font-bold text-[#666] uppercase tracking-widest mb-4">
                Activity Distribution
            </h3>

            <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {stats.map(stat => (
                    <div key={stat.label.id} className="flex items-center group">
                        <div className="w-2 h-2 rounded-full mr-3 shrink-0" style={{ backgroundColor: stat.label.color }} />
                        <div className="flex-1 text-xs text-[#bbb] group-hover:text-[#e6e6e6] transition-colors truncate">
                            {stat.label.name}
                        </div>
                        <div className="text-[11px] font-medium text-[#e6e6e6] ml-2">
                            {stat.hours.toFixed(1)}h <span className="text-[#666] ml-1">({stat.percentage}%)</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="pt-4 border-t border-[#2f2f2f] mt-4">
                <div className="flex justify-between items-center bg-[#2f2f2f]/30 p-2.5 rounded-lg border border-[#3f3f3f]/50">
                    <span className="text-xs font-medium text-[#999999]">Total Tracked</span>
                    <span className="text-sm font-bold text-[#e6e6e6]">{totalHours.toFixed(1)} hours</span>
                </div>
            </div>
        </div>
    );
};
