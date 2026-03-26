"use client";
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import ActivityStats from '@/components/ActivityStats';
import useSettingsStore from '@/store/useSettingsStore';
import useActivityStore from '@/store/useActivityStore';
import { useAuth } from '@/contexts/AuthContext';

const Analytics: React.FC = () => {
  const { userName, syncWithFirestore } = useSettingsStore();
  const { fetchActivities } = useActivityStore();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      syncWithFirestore();
      fetchActivities();
    }
  }, [user, syncWithFirestore, fetchActivities]);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="text-[#999999] text-sm bg-[#191919] border border-[#2f2f2f] px-6 py-4 rounded-lg">
          Please sign in to view your analytics.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-2xl font-semibold text-[#e6e6e6] tracking-tight">
            Welcome, {user?.displayName || userName}
          </h1>
          <p className="mt-1 text-sm text-[#999999]">
            Track your progress, review your schedule and stay productive.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-4 md:mt-0 pt-2 md:pt-0"
        >
          <div className="bg-[#191919] border border-[#2f2f2f] rounded-lg px-4 py-2 shadow-sm text-center">
            <div className="text-xs text-[#999999] mb-1">Current streak</div>
            <div className="text-xl font-semibold text-[#ff5656]">5 days</div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <ActivityStats />
      </div>
    </div>
  );
};

export default Analytics;
