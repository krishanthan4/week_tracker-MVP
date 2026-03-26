import ActivityLabelManager from "@/components/ActivityLabelManager";
import WeeklyTimeGrid from "@/components/WeeklyTimeGrid";
import Image from "next/image";

export default function Home() {
  return (
    <div className="space-y-6 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl auto mx-auto">
        <div className="mb-2">
          <h1 className="text-2xl font-semibold text-[#e6e6e6] tracking-tight">
            Weekly Schedule
          </h1>
          <p className="mt-1 text-sm text-[#999999]">
            Track your daily activities and maintain your Week Tracker streak.
          </p>
        </div>
        
        <WeeklyTimeGrid />
        <ActivityLabelManager />
      </div>
  );
}
