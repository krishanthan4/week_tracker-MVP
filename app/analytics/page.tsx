"use client";
import ActivityStats from '@/components/ActivityStats';
import { useAuth } from '@/contexts/AuthContext';

const Analytics: React.FC = () => {
  const { user } = useAuth();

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
    <div className="space-y-6 pb-24 md:pb-8 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <ActivityStats />
    </div>
  );
};

export default Analytics;
