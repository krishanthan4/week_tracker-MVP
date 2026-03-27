import { formatTimeForDisplay } from "@/util/WeeklyTimeGridUtils";
import React from "react";
import { FaChevronDown } from "react-icons/fa";

// component for the collapsed sleeping hours block
const CollapsedSleepingHoursBlock: React.FC<{
  onClick: () => void;
  startHour: number;
  endHour: number;
}> = ({ onClick, startHour, endHour }) => (
  <div
    className="h-10  cursor-pointer flex items-center justify-center my-1"
    onClick={onClick}
  >
    <div className="flex flex-col items-center text-[#999999] hover:text-[#e6e6e6] transition-colors">
      <div className="text-[10px] font-medium tracking-wide">Sleeping Hours</div>
      <div className="text-[10px] font-medium tracking-wide">({formatTimeForDisplay(startHour, 0)} - {formatTimeForDisplay(endHour, 0)})</div>
      <FaChevronDown className="mt-0.5 text-[10px]" />
    </div>
  </div>
);

export default CollapsedSleepingHoursBlock;