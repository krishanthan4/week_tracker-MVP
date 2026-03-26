import { create } from 'zustand';

interface GridState {
    selectedWeek: Date;
    sleepingHoursCollapsed: boolean;
    setSelectedWeek: (date: Date | ((prev: Date) => Date)) => void;
    setSleepingHoursCollapsed: (collapsed: boolean) => void;
}

const useGridStore = create<GridState>((set) => ({
    selectedWeek: new Date(),
    sleepingHoursCollapsed: true,
    setSelectedWeek: (value) =>
        set((state) => ({
            selectedWeek: typeof value === 'function' ? value(state.selectedWeek) : value,
        })),
    setSleepingHoursCollapsed: (collapsed) => set({ sleepingHoursCollapsed: collapsed }),
}));

export default useGridStore;
