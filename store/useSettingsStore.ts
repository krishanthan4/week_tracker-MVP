import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';

export interface MonkModeGoal {
  id: string;
  title: string;
  description: string;
  targetDays: number;
  startDate: string; // ISO string
}

interface SettingsState {
  theme: 'light' | 'dark';
  userName: string;
  avatar?: string;
  monkModeGoals: MonkModeGoal[];
  currentMonkMode: string | null; // ID of current Week Tracker goal
  sleepingHoursStart: number; // Hour in 24-hour format (0-23)
  sleepingHoursEnd: number; // Hour in 24-hour format (0-23)
  
  // Actions
  setTheme: (theme: 'light' | 'dark') => void;
  setUserInfo: (name: string, avatar?: string) => void;
  addMonkModeGoal: (goal: Omit<MonkModeGoal, 'id'>) => void;
  updateMonkModeGoal: (id: string, goal: Partial<Omit<MonkModeGoal, 'id'>>) => void;
  removeMonkModeGoal: (id: string) => void;
  setCurrentMonkMode: (id: string | null) => void;
  setSleepingHours: (startHour: number, endHour: number) => void;
  syncWithFirestore: () => Promise<void>;
}

// Helper function to get current user ID safely
const getCurrentUserId = () => {
  const user = auth.currentUser;
  return user ? user.uid : null;
};

// Helper function to update Firestore
const updateFirestore = async (data: any) => {
  const userId = getCurrentUserId();
  if (!userId) return;
  
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists()) {
      await updateDoc(userDocRef, { settings: data });
    } else {
      await setDoc(userDocRef, { settings: data });
    }
  } catch (error) {
    console.error('Error updating Firestore:', error);
  }
};

const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      userName: 'Week Tracker User',
      monkModeGoals: [],
      currentMonkMode: null,
      sleepingHoursStart: 22, // Default: 10 PM
      sleepingHoursEnd: 6,    // Default: 6 AM
      
      setTheme: (theme) => {
        set({ theme });
        updateFirestore({ ...get(), theme });
      },
      
      setUserInfo: (name, avatar) => {
        set({ userName: name, avatar });
        updateFirestore({ ...get(), userName: name, avatar });
      },
      
      addMonkModeGoal: (goal) => {
        const newGoal = {
          ...goal,
          id: Date.now().toString(),
        };
        set((state) => ({
          monkModeGoals: [...state.monkModeGoals, newGoal],
        }));
        updateFirestore({ ...get(), monkModeGoals: [...get().monkModeGoals, newGoal] });
      },
      
      updateMonkModeGoal: (id, goal) => {
        set((state) => ({
          monkModeGoals: state.monkModeGoals.map((g) =>
            g.id === id ? { ...g, ...goal } : g
          ),
        }));
        updateFirestore({
          ...get(),
          monkModeGoals: get().monkModeGoals.map((g) => g.id === id ? { ...g, ...goal } : g)
        });
      },
      
      removeMonkModeGoal: (id) => {
        set((state) => ({
          monkModeGoals: state.monkModeGoals.filter((g) => g.id !== id),
          currentMonkMode: state.currentMonkMode === id ? null : state.currentMonkMode,
        }));
        updateFirestore({
          ...get(),
          monkModeGoals: get().monkModeGoals.filter((g) => g.id !== id),
          currentMonkMode: get().currentMonkMode === id ? null : get().currentMonkMode,
        });
      },
      
      setCurrentMonkMode: (id) => {
        set({ currentMonkMode: id });
        updateFirestore({ ...get(), currentMonkMode: id });
      },
      
      setSleepingHours: (startHour, endHour) => {
        set({ 
          sleepingHoursStart: startHour, 
          sleepingHoursEnd: endHour 
        });
        updateFirestore({
          ...get(),
          sleepingHoursStart: startHour,
          sleepingHoursEnd: endHour
        });
      },
      
      syncWithFirestore: async () => {
        const userId = getCurrentUserId();
        if (!userId) return;
        
        try {
          const userDocRef = doc(db, 'users', userId);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists() && userDoc.data().settings) {
            // Get data from Firestore and update local state
            const firestoreData = userDoc.data().settings;
            set({
              theme: firestoreData.theme || 'light',
              userName: firestoreData.userName || 'Week Tracker User',
              avatar: firestoreData.avatar,
              monkModeGoals: firestoreData.monkModeGoals || [],
              currentMonkMode: firestoreData.currentMonkMode || null,
              sleepingHoursStart: firestoreData.sleepingHoursStart || 22,
              sleepingHoursEnd: firestoreData.sleepingHoursEnd || 6,
            });
          } else {
            // Create initial user settings in Firestore
            await setDoc(userDocRef, { settings: get() });
          }
        } catch (error) {
          console.error('Error syncing with Firestore:', error);
        }
      },
    }),
    {
      name: 'monk-mode-settings-storage',
    }
  )
);

export default useSettingsStore;
