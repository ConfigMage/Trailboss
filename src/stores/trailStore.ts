import { create } from 'zustand';
import type { Trail, TrailFilters, MapBounds } from '../types';

interface TrailState {
  trails: Trail[];
  selectedTrail: Trail | null;
  filters: TrailFilters;
  isLoading: boolean;
  error: string | null;
  mapBounds: MapBounds | null;

  setTrails: (trails: Trail[]) => void;
  addTrails: (trails: Trail[]) => void;
  selectTrail: (trail: Trail | null) => void;
  setFilters: (filters: Partial<TrailFilters>) => void;
  resetFilters: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setMapBounds: (bounds: MapBounds) => void;
}

const defaultFilters: TrailFilters = {
  difficulty: [],
  minDistance: 0,
  maxDistance: 50,
  minElevation: 0,
  maxElevation: 10000,
  features: [],
  dogFriendly: null,
};

export const useTrailStore = create<TrailState>((set) => ({
  trails: [],
  selectedTrail: null,
  filters: defaultFilters,
  isLoading: false,
  error: null,
  mapBounds: null,

  setTrails: (trails) => set({ trails }),
  addTrails: (newTrails) => set((state) => {
    const existingIds = new Set(state.trails.map(t => t.id));
    const uniqueNew = newTrails.filter(t => !existingIds.has(t.id));
    return { trails: [...state.trails, ...uniqueNew] };
  }),
  selectTrail: (trail) => set({ selectedTrail: trail }),
  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters }
  })),
  resetFilters: () => set({ filters: defaultFilters }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setMapBounds: (mapBounds) => set({ mapBounds }),
}));

// Selector for filtered trails
export const useFilteredTrails = () => {
  const { trails, filters } = useTrailStore();

  return trails.filter((trail) => {
    if (filters.difficulty.length > 0 && !filters.difficulty.includes(trail.difficulty)) {
      return false;
    }
    if (trail.distance_miles < filters.minDistance || trail.distance_miles > filters.maxDistance) {
      return false;
    }
    if (trail.elevation_gain_ft < filters.minElevation || trail.elevation_gain_ft > filters.maxElevation) {
      return false;
    }
    if (filters.features.length > 0 && !filters.features.some(f => trail.features.includes(f))) {
      return false;
    }
    if (filters.dogFriendly !== null && trail.dog_friendly !== filters.dogFriendly) {
      return false;
    }
    return true;
  });
};
