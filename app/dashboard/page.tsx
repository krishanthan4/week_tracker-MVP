"use client";
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import ActivityStats from '@/components/ActivityStats';
import useSettingsStore from '@/store/useSettingsStore';
import useActivityStore from '@/store/useActivityStore';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { userName, syncWithFirestore } = useSettingsStore();
  const { fetchActivities } = useActivityStore();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Sync settings and activities from Firestore
      syncWithFirestore();
      fetchActivities();
    }
  }, [user]);

  return (
    <Layout title="Dashboard - Week Tracker">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white transition-colors duration-200">
              Welcome, {user?.displayName || userName}
            </h1>
            <p className="mt-1 text-zinc-500 dark:text-zinc-400 transition-colors duration-200">
              Track your progress, stay in Week Tracker, and become your best self.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 md:mt-0"
          >
            <div className="bg-white dark:bg-zinc-800 rounded-lg px-4 py-2 shadow text-center transition-colors duration-200">
              <div className="text-xs text-zinc-500 dark:text-zinc-400 transition-colors duration-200">Current streak</div>
              <div className="text-2xl font-bold text-orange-400">5 days</div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ActivityStats />
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
