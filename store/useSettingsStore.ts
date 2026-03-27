import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';


interface SettingsState {
  userName: string;
  avatar?: string;
  sleepingHoursStart: number; // Hour in 24-hour format (0-23)
  sleepingHoursEnd: number; // Hour in 24-hour format (0-23)
  gridInterval: number; // Interval in minutes (30 or 60)

  // Actions
  setUserInfo: (name: string, avatar?: string) => void;
  setSleepingHours: (startHour: number, endHour: number) => void;
  setGridInterval: (interval: number) => void;
  syncWithFirestore: () => Promise<void>;
}

// Helper function to get current user ID safely
const getCurrentUserId = () => {
  const user = auth.currentUser;
  return user ? user.uid : null;
};

// Helper function to extract serializable state
const extractState = (data: Partial<SettingsState>) => {
  const serializableData: Record<string, unknown> = {};

  // Only include defined values and skip functions
  (Object.keys(data) as Array<keyof SettingsState>).forEach((key) => {
    const value = data[key];
    if (
      value !== undefined &&
      typeof value !== 'function'
    ) {
      serializableData[key as string] = value;
    }
  });

  return serializableData;
};

// Helper function to update Firestore
const updateFirestore = async (data: Partial<SettingsState>) => {
  const serializableData = extractState(data);
  const userId = getCurrentUserId();
  if (!userId) return;

  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
      await updateDoc(userDocRef, { settings: serializableData });
    } else {
      await setDoc(userDocRef, { settings: serializableData });
    }
  } catch (error) {
    console.error('Error updating Firestore:', error);
  }
};

const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      userName: 'Week Tracker User',
      sleepingHoursStart: 22, // Default: 10 PM
      sleepingHoursEnd: 6,    // Default: 6 AM
      gridInterval: 60,       // Default: 1 hour

      setUserInfo: (name, avatar) => {
        set({ userName: name, avatar });
        updateFirestore({ ...get(), userName: name, avatar });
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

      setGridInterval: (interval) => {
        set({ gridInterval: interval });
        updateFirestore({ ...get(), gridInterval: interval });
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
              userName: firestoreData.userName || 'Week Tracker User',
              avatar: firestoreData.avatar,
              sleepingHoursStart: firestoreData.sleepingHoursStart || 22,
              sleepingHoursEnd: firestoreData.sleepingHoursEnd || 6,
              gridInterval: firestoreData.gridInterval || 60,
            });
          } else {
            // Create initial user settings in Firestore
            await setDoc(userDocRef, { settings: extractState(get()) });
          }
        } catch (error) {
          console.error('Error syncing with Firestore:', error);
        }
      },
    }),
    {
      name: 'settings-storage',
    }
  )
);

export default useSettingsStore;
