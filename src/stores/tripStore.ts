import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SavedTrip, GearItem } from '../types';

interface TripState {
  trips: SavedTrip[];
  currentTrip: SavedTrip | null;

  addTrip: (trip: SavedTrip) => void;
  updateTrip: (id: string, updates: Partial<SavedTrip>) => void;
  deleteTrip: (id: string) => void;
  setCurrentTrip: (trip: SavedTrip | null) => void;
  toggleGearItem: (tripId: string, itemId: string) => void;
  addGearItem: (tripId: string, item: GearItem) => void;
  removeGearItem: (tripId: string, itemId: string) => void;
}

export const useTripStore = create<TripState>()(
  persist(
    (set) => ({
      trips: [],
      currentTrip: null,

      addTrip: (trip) => set((state) => ({
        trips: [...state.trips, trip]
      })),

      updateTrip: (id, updates) => set((state) => ({
        trips: state.trips.map((t) =>
          t.id === id ? { ...t, ...updates } : t
        ),
        currentTrip: state.currentTrip?.id === id
          ? { ...state.currentTrip, ...updates }
          : state.currentTrip
      })),

      deleteTrip: (id) => set((state) => ({
        trips: state.trips.filter((t) => t.id !== id),
        currentTrip: state.currentTrip?.id === id ? null : state.currentTrip
      })),

      setCurrentTrip: (trip) => set({ currentTrip: trip }),

      toggleGearItem: (tripId, itemId) => set((state) => ({
        trips: state.trips.map((t) =>
          t.id === tripId
            ? {
                ...t,
                gear_checklist: t.gear_checklist.map((item) =>
                  item.id === itemId ? { ...item, packed: !item.packed } : item
                ),
              }
            : t
        ),
      })),

      addGearItem: (tripId, item) => set((state) => ({
        trips: state.trips.map((t) =>
          t.id === tripId
            ? { ...t, gear_checklist: [...t.gear_checklist, item] }
            : t
        ),
      })),

      removeGearItem: (tripId, itemId) => set((state) => ({
        trips: state.trips.map((t) =>
          t.id === tripId
            ? {
                ...t,
                gear_checklist: t.gear_checklist.filter((item) => item.id !== itemId),
              }
            : t
        ),
      })),
    }),
    {
      name: 'trail-boss-trips',
    }
  )
);
