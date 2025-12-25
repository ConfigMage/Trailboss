import { useState, useEffect } from 'react';
import type { ElevationPoint } from '../types';
import { calculateElevationProfile, calculateElevationStats } from '../lib/api/elevation';

export function useElevation(coordinates: [number, number][] | undefined) {
  const [profile, setProfile] = useState<ElevationPoint[]>([]);
  const [stats, setStats] = useState<{ gain: number; loss: number; highPoint: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!coordinates || coordinates.length < 2) {
      setProfile([]);
      setStats(null);
      return;
    }

    const loadElevation = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const elevationProfile = await calculateElevationProfile(coordinates);
        setProfile(elevationProfile);
        setStats(calculateElevationStats(elevationProfile));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load elevation data');
        // Use placeholder data if elevation API fails
        setProfile([]);
        setStats(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadElevation();
  }, [coordinates]);

  return { profile, stats, isLoading, error };
}
