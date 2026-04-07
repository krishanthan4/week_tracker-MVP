import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  updateDoc,
  addDoc
} from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';

export interface ActivityLabel {
  id: string;
  name: string;
  color: string;
  category?: 'sleep' | 'productive' | 'less_productive' | 'wasted';
}

export interface ActivityComponent {
  labelId: string;
  percentage: number;
}

export interface Activity {
  id: string;
  date: string; // ISO string
  labelId: string;
  note?: string;
  components?: ActivityComponent[];
}

interface ActivityState {
  activities: Activity[];
  activityLabels: ActivityLabel[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchActivities: () => Promise<void>;
  addActivity: (date: Date, hour: number, minute: number, labelId: string, note?: string, components?: ActivityComponent[]) => Promise<void>;
  removeActivity: (id: string) => Promise<void>;
  updateActivity: (id: string, data: Partial<Omit<Activity, 'id'>>) => Promise<void>;
  addActivityLabel: (name: string, color: string, category?: ActivityLabel['category']) => Promise<void>;
  updateActivityLabel: (id: string, data: Partial<Omit<ActivityLabel, 'id'>>) => Promise<void>;
  removeActivityLabel: (id: string) => Promise<void>;
}

// Helper function to get current user ID safely
const getCurrentUserId = () => {
  const user = auth.currentUser;
  return user ? user.uid : null;
};

const useActivityStore = create<ActivityState>()(
  persist(
    (set, get) => ({
      activities: [],
      activityLabels: [
        { id: 'work', name: 'Work', color: '#4F46E5', category: 'productive' },
        { id: 'study', name: 'Study', color: '#0EA5E9', category: 'productive' },
        { id: 'exercise', name: 'Exercise', color: '#10B981', category: 'productive' },
        { id: 'leisure', name: 'Leisure', color: '#F59E0B', category: 'less_productive' },
        { id: 'sleep', name: 'Sleep', color: '#6366F1', category: 'sleep' }
      ],
      isLoading: false,
      error: null,

      fetchActivities: async () => {
        const userId = getCurrentUserId();
        if (!userId) return;

        set({ isLoading: true, error: null });

        try {
          // Fetch activity labels
          const labelsQuery = collection(db, 'users', userId, 'activityLabels');
          const labelSnapshot = await getDocs(labelsQuery);
          const labels = labelSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as ActivityLabel[];

          // Use default labels if none exist
          if (labels.length === 0) {
            const defaultLabels = get().activityLabels;
            // Create default labels in Firestore
            for (const label of defaultLabels) {
              await setDoc(doc(db, 'users', userId, 'activityLabels', label.id), {
                name: label.name,
                color: label.color,
                category: label.category || 'productive'
              });
            }
          } else {
            set({ activityLabels: labels });
          }

          // Fetch activities
          const activitiesQuery = collection(db, 'users', userId, 'activities');
          const activitySnapshot = await getDocs(activitiesQuery);
          const activities = activitySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Activity[];

          set({ activities, isLoading: false });
        } catch (error) {
          console.error('Error fetching activities:', error);
          set({ error: 'Failed to fetch activities', isLoading: false });
        }
      },

      addActivity: async (date, hour, minute, labelId, note, components) => {
        const userId = getCurrentUserId();

        // Create a new date object with the hour and minute set
        const activityDate = new Date(date);
        activityDate.setHours(hour, minute, 0, 0);

        if (userId) {
          try {
            // Create the activity in Firestore
            const activitiesRef = collection(db, 'users', userId, 'activities');
            const newActivity = {
              date: activityDate.toISOString(),
              labelId,
              note: note || '',
              ...(components && components.length > 1 ? { components } : {})
            };

            const docRef = await addDoc(activitiesRef, newActivity);

            // Update the local state
            set(state => ({
              activities: [...state.activities, { id: docRef.id, ...newActivity }]
            }));
          } catch (error) {
            console.error('Error adding activity:', error);
            set({ error: 'Failed to add activity' });
          }
        } else {
          // Unauthenticated: store temporarily in zustand
          const newActivity = {
            id: Date.now().toString(),
            date: activityDate.toISOString(),
            labelId,
            note: note || '',
            ...(components && components.length > 1 ? { components } : {})
          };
          set(state => ({
            activities: [...state.activities, newActivity]
          }));
        }
      },

      removeActivity: async (id) => {
        const userId = getCurrentUserId();

        if (userId) {
          try {
            // Delete the activity from Firestore
            await deleteDoc(doc(db, 'users', userId, 'activities', id));

            // Update the local state
            set(state => ({
              activities: state.activities.filter(activity => activity.id !== id)
            }));
          } catch (error) {
            console.error('Error removing activity:', error);
            set({ error: 'Failed to remove activity' });
          }
        } else {
          // Unauthenticated: remove temporarily in zustand
          set(state => ({
            activities: state.activities.filter(activity => activity.id !== id)
          }));
        }
      },

      updateActivity: async (id, data) => {
        const userId = getCurrentUserId();

        if (userId) {
          try {
            // Update the activity in Firestore
            await updateDoc(doc(db, 'users', userId, 'activities', id), data);

            // Update the local state
            set(state => ({
              activities: state.activities.map(activity =>
                activity.id === id ? { ...activity, ...data } : activity
              )
            }));
          } catch (error) {
            console.error('Error updating activity:', error);
            set({ error: 'Failed to update activity' });
          }
        } else {
          // Unauthenticated: update temporarily in zustand
          set(state => ({
            activities: state.activities.map(activity =>
              activity.id === id ? { ...activity, ...data } : activity
            )
          }));
        }
      },

      addActivityLabel: async (name, color, category) => {
        const userId = getCurrentUserId();

        if (userId) {
          try {
            // Create the label in Firestore
            const labelsRef = collection(db, 'users', userId, 'activityLabels');
            const newLabel = { name, color, category };
            const docRef = await addDoc(labelsRef, newLabel);

            // Update the local state
            set(state => ({
              activityLabels: [...state.activityLabels, { id: docRef.id, ...newLabel }]
            }));
          } catch (error) {
            console.error('Error adding label:', error);
            set({ error: 'Failed to add label' });
          }
        } else {
          // Unauthenticated: add temporarily in zustand
          set(state => ({
            activityLabels: [...state.activityLabels, { id: Date.now().toString(), name, color, category }]
          }));
        }
      },

      updateActivityLabel: async (id, data) => {
        const userId = getCurrentUserId();

        if (userId) {
          try {
            // Update the label in Firestore
            await updateDoc(doc(db, 'users', userId, 'activityLabels', id), data);

            // Update the local state
            set(state => ({
              activityLabels: state.activityLabels.map(label =>
                label.id === id ? { ...label, ...data } : label
              )
            }));
          } catch (error) {
            console.error('Error updating label:', error);
            set({ error: 'Failed to update label' });
          }
        } else {
          // Unauthenticated: update temporarily in zustand
          set(state => ({
            activityLabels: state.activityLabels.map(label =>
              label.id === id ? { ...label, ...data } : label
            )
          }));
        }
      },

      removeActivityLabel: async (id) => {
        const userId = getCurrentUserId();

        if (userId) {
          try {
            // Delete the label from Firestore
            await deleteDoc(doc(db, 'users', userId, 'activityLabels', id));

            // Update the local state
            set(state => ({
              activityLabels: state.activityLabels.filter(label => label.id !== id)
            }));

            // Also remove any activities using this label
            const activities = get().activities.filter(activity => activity.labelId === id);
            for (const activity of activities) {
              await get().removeActivity(activity.id);
            }
          } catch (error) {
            console.error('Error removing label:', error);
            set({ error: 'Failed to remove label' });
          }
        } else {
          // Unauthenticated: remove temporarily in zustand
          set(state => ({
            activityLabels: state.activityLabels.filter(label => label.id !== id)
          }));
          // Remove related tracking temporarily in state
          set(state => ({
            activities: state.activities.filter(activity => activity.labelId !== id)
          }));
        }
      }
    }),
    {
      name: 'activity-storage',
      partialize: (state) => ({
        activities: state.activities,
        activityLabels: state.activityLabels
      })
    }
  )
);

export default useActivityStore;
