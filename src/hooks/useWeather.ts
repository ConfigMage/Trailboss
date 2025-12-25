import { useState, useEffect } from 'react';
import type { WeatherData } from '../types';
import { fetchWeather } from '../lib/api/weather';

export function useWeather(lat: number | undefined, lon: number | undefined) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (lat === undefined || lon === undefined) {
      setWeather(null);
      return;
    }

    const loadWeather = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await fetchWeather(lat, lon);
        setWeather(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load weather');
      } finally {
        setIsLoading(false);
      }
    };

    loadWeather();
  }, [lat, lon]);

  return { weather, isLoading, error };
}
