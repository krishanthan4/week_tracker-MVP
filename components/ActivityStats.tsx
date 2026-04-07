"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import useActivityStore from '@/store/useActivityStore';
import useSettingsStore from '@/store/useSettingsStore';
import { useAuth } from '@/contexts/AuthContext';
import { useActivityStatsCalculation } from '@/hooks/useActivityStatsCalculation';
import { StatsChart } from './ActivityStats/StatsChart';
import { StatsBreakdown } from './ActivityStats/StatsBreakdown';

const timeRanges = [
  { label: 'Today', days: 1 },
  { label: 'Yesterday', days: 1, isYesterday: true },
  { label: 'Last 7 Days', days: 7 },
  { label: 'Last 30 Days', days: 30 },
];

const ActivityStats: React.FC = () => {
  const [selectedRange, setSelectedRange] = useState(timeRanges[2]);
  const { activities, activityLabels, fetchActivities } = useActivityStore();
  const { user } = useAuth();
  const { gridInterval, sleepingHoursStart, sleepingHoursEnd } = useSettingsStore();

  useEffect(() => {
    if (user) fetchActivities();
  }, [user, fetchActivities]);

  const {
    filteredActivities,
    activityStats,
    categoryStats,
    totalHours,
    activityCounts
  } = useActivityStatsCalculation(
    activities,
    activityLabels,
    selectedRange,
    gridInterval,
    sleepingHoursStart,
    sleepingHoursEnd
  );

  const chartLabels = activityStats.map(s => s.label.name);
  const chartData = activityStats.map(s => s.count);
  const chartColors = activityStats.map(s => s.label.color);

  return (
    <motion.div
      className="bg-[#191919] md:p-8 p-4 rounded-xl md:border md:border-[#2f2f2f] shadow-2xl relative overflow-hidden"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#e6e6e6] tracking-tight">Your Activity Insights</h2>
          <p className="mt-1 text-sm text-[#888]">Comprehensive breakdown of your time allocation.</p>
        </div>

        <div className="flex p-0.5 bg-[#252525] border border-[#3f3f3f] rounded-lg shadow-inner overflow-x-auto whitespace-nowrap scrollbar-none">
          {timeRanges.map(range => (
            <button
              key={range.label}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 ${selectedRange.label === range.label
                ? 'bg-[#3f3f3f] text-[#e6e6e6] shadow-md'
                : 'text-[#666] hover:text-[#bbb] hover:bg-[#2f2f2f]'
                }`}
              onClick={() => setSelectedRange(range)}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {activityStats.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 flex items-center justify-center py-4">
            <StatsChart labels={chartLabels} data={chartData} colors={chartColors} />
          </div>

          <div className="lg:col-span-7">
            <StatsBreakdown stats={activityStats} categoryStats={categoryStats} totalHours={totalHours} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-[#2f2f2f] rounded-xl bg-[#1e1e1e]/30">
          <div className="w-16 h-16 rounded-full bg-[#252525] flex items-center justify-center mb-4 text-[#444]">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-[#e6e6e6] font-semibold mb-1">Insufficient Data</h3>
          <p className="text-sm text-[#666] max-w-[250px]">Try expanding your time range or logging more entries in the schedule view.</p>
        </div>
      )}
    </motion.div>
  );
};

export default ActivityStats;
