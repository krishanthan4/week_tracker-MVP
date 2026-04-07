"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import useActivityStore from '@/store/useActivityStore';
import useSettingsStore from '@/store/useSettingsStore';
import { subDays, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const timeRanges = [
  { label: 'Today', days: 1 },
  { label: 'Yesterday', days: 1, isYesterday: true },
  { label: 'Last 7 Days', days: 7 },
  { label: 'Last 30 Days', days: 30 },
];

const ActivityStats: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRanges[2]);
  const { activities, activityLabels, fetchActivities } = useActivityStore();
  const { user } = useAuth();
  const { gridInterval, sleepingHoursStart, sleepingHoursEnd } = useSettingsStore();

  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [user, fetchActivities]);

  // Filter activities based on selected time range
  const filteredActivities = activities.filter(activity => {
    const activityDate = parseISO(activity.date);
    let rangeStartDate, rangeEndDate;

    if (selectedTimeRange.isYesterday) {
      rangeStartDate = startOfDay(subDays(new Date(), 1));
      rangeEndDate = endOfDay(subDays(new Date(), 1));
    } else {
      rangeStartDate = startOfDay(subDays(new Date(), selectedTimeRange.days - 1));
      rangeEndDate = endOfDay(new Date());
    }

    return isWithinInterval(activityDate, {
      start: rangeStartDate,
      end: rangeEndDate
    });
  });

  // --- Calculate default sleep gap hours ---
  const activitySet = new Set(filteredActivities.map(a => {
    const d = parseISO(a.date);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}-${d.getMinutes()}`;
  }));

  let defaultSleepGapHours = 0;
  const now = new Date();

  let currentRangeStart, currentRangeEnd;
  if (selectedTimeRange.isYesterday) {
    currentRangeStart = startOfDay(subDays(now, 1));
    currentRangeEnd = endOfDay(subDays(now, 1));
  } else {
    currentRangeStart = startOfDay(subDays(now, selectedTimeRange.days - 1));
    currentRangeEnd = endOfDay(now);
  }

  let intervalTime = new Date(currentRangeStart);

  while (intervalTime <= currentRangeEnd && intervalTime <= now) {
    const hour = intervalTime.getHours();

    const isSleepWindow = sleepingHoursStart <= sleepingHoursEnd
      ? hour >= sleepingHoursStart && hour < sleepingHoursEnd
      : hour >= sleepingHoursStart || hour < sleepingHoursEnd;

    if (isSleepWindow) {
      const key = `${intervalTime.getFullYear()}-${intervalTime.getMonth()}-${intervalTime.getDate()}-${intervalTime.getHours()}-${intervalTime.getMinutes()}`;
      if (!activitySet.has(key)) {
        defaultSleepGapHours += (gridInterval / 60);
      }
    }
    intervalTime.setMinutes(intervalTime.getMinutes() + gridInterval);
  }

  // Calculate activity distribution mapped correctly via Components fractional percentage
  const activityCounts: Record<string, number> = {};
  filteredActivities.forEach(activity => {
    const components = activity.components?.length ? activity.components : [{ labelId: activity.labelId, percentage: 100 }];

    components.forEach(comp => {
      activityCounts[comp.labelId] = (activityCounts[comp.labelId] || 0) + (comp.percentage / 100);
    });
  });

  // Inject the default sleeping gap slots natively!
  if (defaultSleepGapHours > 0) {
    const sleepLabel = activityLabels.find(l => l.category === 'sleep');
    if (sleepLabel) {
      activityCounts[sleepLabel.id] = (activityCounts[sleepLabel.id] || 0) + (defaultSleepGapHours / (gridInterval / 60));
    }
  }

  // Total blocks accurately representing components and gap sleep time
  const totalTrackedBlocks = Object.values(activityCounts).reduce((a, b) => a + b, 0);

  // Prepare chart data
  const chartData = {
    labels: Object.keys(activityCounts).map(labelId => {
      const label = activityLabels.find(l => l.id === labelId);
      return label ? label.name : 'Unknown';
    }),
    datasets: [
      {
        data: Object.values(activityCounts),
        backgroundColor: Object.keys(activityCounts).map(labelId => {
          const label = activityLabels.find(l => l.id === labelId);
          return label ? label.color : '#3f3f3f';
        }),
        borderWidth: 0,
      }
    ]
  };

  const chartOptions = {
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          color: '#e6e6e6',
          font: {
            size: 12
          }
        }
      }
    },
    cutout: '70%',
    responsive: true,
    maintainAspectRatio: false
  };

  // Count activities by label for the stats
  const activityStats = activityLabels.map(label => {
    const count = activityCounts[label.id] || 0;
    const hours = count * (gridInterval / 60);
    const percentage = totalTrackedBlocks > 0
      ? Math.round((count / totalTrackedBlocks) * 100)
      : 0;

    return {
      label,
      count,
      hours,
      percentage
    };
  }).sort((a, b) => b.count - a.count);

  const categoryStats = {
    productive: activityStats.filter(s => s.label.category === 'productive').reduce((acc, s) => acc + s.hours, 0),
    sleep: activityStats.filter(s => s.label.category === 'sleep').reduce((acc, s) => acc + s.hours, 0),
    less_productive: activityStats.filter(s => s.label.category === 'less_productive').reduce((acc, s) => acc + s.hours, 0),
    wasted: activityStats.filter(s => s.label.category === 'wasted').reduce((acc, s) => acc + s.hours, 0),
  };

  return (
    <motion.div
      className="bg-[#191919] md:border md:border-[#2f2f2f] rounded-lg shadow-sm p-5 "
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <div className="mb-1">
        <h2 className="text-xl font-semibold text-[#e6e6e6]">Activity Statistics</h2>
        <p className="mt-1 text-sm text-[#999999]">
          Track your progress, review your schedule and stay productive.
        </p>
        <div className="mt-3 inline-flex p-1 bg-[#252525] border border-[#3f3f3f] rounded-md">
          {timeRanges.map(range => (
            <button
              key={range.label}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${selectedTimeRange.label === range.label
                ? 'bg-[#3f3f3f] text-[#e6e6e6] shadow-sm'
                : 'text-[#999999] hover:text-[#e6e6e6] hover:bg-[#2f2f2f]'
                }`}
              onClick={() => setSelectedTimeRange(range)}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {filteredActivities.length > 0 ? (
        <div className="grid grid-cols-1 md:pt-0 pt-3 md:grid-cols-2 gap-8 items-center">
          <div className="w-full h-64 flex items-center justify-center">
            <Doughnut data={chartData} options={chartOptions} />
          </div>

          <div className="space-y-3 pl-0 md:pl-4">
            <h3 className="text-xs font-semibold text-[#999999] uppercase tracking-wider mb-4">
              Activity Breakdown
            </h3>

            {activityStats.filter(stat => stat.count > 0).map(stat => (
              <div key={stat.label.id} className="flex items-center">
                <div
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: stat.label.color }}
                />
                <div className="flex-1 text-sm text-[#e6e6e6] font-medium">
                  {stat.label.name}
                </div>
                <div className="text-xs">
                  <span className="font-medium text-[#e6e6e6]">
                    {parseFloat(stat.hours.toFixed(2))} hours
                  </span>
                  <span className="ml-1 text-[#999999]">
                    ({stat.percentage}%)
                  </span>
                </div>
              </div>
            ))}

            <div className="pt-4 border-t border-[#2f2f2f] mt-5 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#999999]">Productive Time:</span>
                <span className="font-medium text-[#e6e6e6]">{parseFloat(categoryStats.productive.toFixed(2))} hours</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#999999]">Sleeping Time:</span>
                <span className="font-medium text-[#e6e6e6]">{parseFloat(categoryStats.sleep.toFixed(2))} hours</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#999999]">Less Productive Time:</span>
                <span className="font-medium text-[#e6e6e6]">{parseFloat(categoryStats.less_productive.toFixed(2))} hours</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#999999]">Wasted Time:</span>
                <span className="font-medium text-[#e6e6e6]">{parseFloat(categoryStats.wasted.toFixed(2))} hours</span>
              </div>

              <div className="flex justify-between text-sm font-semibold mt-2 pt-2 border-t border-[#3f3f3f]">
                <span className="text-[#999999]">Total tracked hours:</span>
                <span className="text-[#e6e6e6]">{parseFloat((totalTrackedBlocks * (gridInterval / 60)).toFixed(2))}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-[#999999] text-sm">
          No activity data found for this time period.
          <div className="mt-2 text-xs">
            Add activities in the Schedule page to see statistics.
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ActivityStats;
