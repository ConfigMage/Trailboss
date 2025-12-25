import { useEffect, useCallback } from 'react';
import { useTrailStore } from '../stores/trailStore';
import { fetchTrailsFromOverpass } from '../lib/api/trails';
import type { Trail, MapBounds } from '../types';
import bundledTrails from '../data/oregon-trails.json';

export function useTrails() {
  const {
    trails,
    isLoading,
    error,
    mapBounds,
    setTrails,
    addTrails,
    setLoading,
    setError,
  } = useTrailStore();

  // Load bundled trails on mount
  useEffect(() => {
    if (trails.length === 0) {
      setTrails(bundledTrails as Trail[]);
    }
  }, [trails.length, setTrails]);

  // Fetch trails from Overpass when map bounds change
  const fetchTrailsForBounds = useCallback(async (bounds: MapBounds) => {
    // Don't fetch if zoomed out too far
    const latDiff = bounds.north - bounds.south;
    const lonDiff = bounds.east - bounds.west;
    if (latDiff > 1 || lonDiff > 1) {
      return; // Too zoomed out, would return too many results
    }

    setLoading(true);
    setError(null);

    try {
      const newTrails = await fetchTrailsFromOverpass(bounds);
      addTrails(newTrails);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trails');
    } finally {
      setLoading(false);
    }
  }, [addTrails, setLoading, setError]);

  // Auto-fetch when bounds change (debounced effect in component)
  useEffect(() => {
    if (!mapBounds) return;

    const timeoutId = setTimeout(() => {
      fetchTrailsForBounds(mapBounds);
    }, 500); // Debounce 500ms

    return () => clearTimeout(timeoutId);
  }, [mapBounds, fetchTrailsForBounds]);

  return {
    trails,
    isLoading,
    error,
    refetch: mapBounds ? () => fetchTrailsForBounds(mapBounds) : undefined,
  };
}
