"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import useActivityStore, { Activity } from '@/store/useActivityStore';
import { subDays, format, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const timeRanges = [
  { label: 'Today', days: 1 },
  { label: 'Last 7 Days', days: 7 },
  { label: 'Last 30 Days', days: 30 },
];

const ActivityStats: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRanges[1]);
  const { activities, activityLabels, fetchActivities } = useActivityStore();
  const { user } = useAuth();
  
  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [user]);

  // Filter activities based on selected time range
  const filteredActivities = activities.filter(activity => {
    const activityDate = parseISO(activity.date);
    const rangeStartDate = startOfDay(subDays(new Date(), selectedTimeRange.days - 1));
    const rangeEndDate = endOfDay(new Date());
    
    return isWithinInterval(activityDate, {
      start: rangeStartDate,
      end: rangeEndDate
    });
  });
  
  // Calculate activity distribution
  const activityCounts: Record<string, number> = {};
  filteredActivities.forEach(activity => {
    if (activityCounts[activity.labelId]) {
      activityCounts[activity.labelId]++;
    } else {
      activityCounts[activity.labelId] = 1;
    }
  });
  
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
          return label ? label.color : '#CBD5E0';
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
    const percentage = filteredActivities.length > 0 
      ? Math.round((count / filteredActivities.length) * 100) 
      : 0;
    
    return {
      label,
      count,
      percentage
    };
  }).sort((a, b) => b.count - a.count);
  
  return (
    <motion.div 
      className="bg-white dark:bg-zinc-800 rounded-lg shadow p-6 transition-colors duration-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white transition-colors duration-200">Activity Statistics</h2>
        
        <div className="mt-3 inline-flex p-1 bg-zinc-100 dark:bg-zinc-700 rounded-md transition-colors duration-200">
          {timeRanges.map(range => (
            <button
              key={range.label}
              className={`px-3 py-1 text-sm rounded-md transition-colors duration-200 ${
                selectedTimeRange.label === range.label
                  ? 'bg-white dark:bg-zinc-600 shadow-sm font-medium text-zinc-800 dark:text-white'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
              }`}
              onClick={() => setSelectedTimeRange(range)}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
      
      {filteredActivities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="w-full h-64 flex items-center justify-center">
            <Doughnut data={chartData} options={chartOptions} />
          </div>
          
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider transition-colors duration-200">
              Activity Breakdown
            </h3>
            
            {activityStats.filter(stat => stat.count > 0).map(stat => (
              <div key={stat.label.id} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: stat.label.color }}
                />
                <div className="flex-1 text-zinc-700 dark:text-zinc-300 transition-colors duration-200">
                  {stat.label.name}
                </div>
                <div className="text-sm">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300 transition-colors duration-200">
                    {stat.count} hours
                  </span>
                  <span className="ml-1 text-zinc-500 dark:text-zinc-400 transition-colors duration-200">
                    ({stat.percentage}%)
                  </span>
                </div>
              </div>
            ))}
            
            <div className="pt-2 border-t border-gray-200 dark:border-gray-700 mt-4 transition-colors duration-200">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400 transition-colors duration-200">
                  Total logged hours:
                </span>
                <span className="font-medium text-zinc-700 dark:text-zinc-300 transition-colors duration-200">
                  {filteredActivities.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-zinc-500 dark:text-zinc-400 transition-colors duration-200">
          No activity data found for this time period.
          <div className="mt-2 text-sm">
            Add activities in the Schedule page to see statistics.
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ActivityStats;
