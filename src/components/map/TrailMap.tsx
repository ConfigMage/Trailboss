import { useEffect, useRef, useState, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapPin, Navigation, Layers } from 'lucide-react';
import { Button } from '../ui/Button';
import { useTrailStore, useFilteredTrails } from '../../stores/trailStore';
import type { Trail } from '../../types';

interface TrailMapProps {
  onTrailSelect: (trail: Trail) => void;
}

export function TrailMap({ onTrailSelect }: TrailMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [isLocating, setIsLocating] = useState(false);
  const [mapStyle, setMapStyle] = useState<'liberty' | 'positron'>('liberty');

  const trails = useFilteredTrails();
  const { setMapBounds } = useTrailStore();

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty/style.json',
      center: [-121.5, 44.0], // Central Oregon
      zoom: 6,
      minZoom: 5,
      maxZoom: 18,
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.current.addControl(new maplibregl.ScaleControl(), 'bottom-right');

    // Update bounds on move
    map.current.on('moveend', () => {
      if (!map.current) return;
      const bounds = map.current.getBounds();
      setMapBounds({
        north: bounds.getNorth(),
        south: bounds.getSouth(),
        east: bounds.getEast(),
        west: bounds.getWest(),
      });
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [setMapBounds]);

  // Update map style
  useEffect(() => {
    if (!map.current) return;
    const styleUrl = mapStyle === 'liberty'
      ? 'https://tiles.openfreemap.org/styles/liberty/style.json'
      : 'https://tiles.openfreemap.org/styles/positron/style.json';
    map.current.setStyle(styleUrl);
  }, [mapStyle]);

  // Add trail markers
  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Add new markers
    trails.forEach(trail => {
      const el = document.createElement('div');
      el.className = 'trail-marker';
      el.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-forest text-white flex items-center justify-center shadow-lg cursor-pointer hover:scale-110 transition-transform border-2 border-white">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 11 18-5v12L3 14v-3z"/>
            <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>
          </svg>
        </div>
      `;
      el.addEventListener('click', () => onTrailSelect(trail));

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat(trail.trailhead_coordinates)
        .addTo(map.current!);

      markersRef.current.push(marker);
    });
  }, [trails, onTrailSelect]);

  // Geolocation handler
  const handleLocate = useCallback(() => {
    if (!map.current) return;

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        map.current?.flyTo({
          center: [longitude, latitude],
          zoom: 12,
          duration: 2000,
        });

        // Add user location marker
        new maplibregl.Marker({
          color: '#4A90A4',
        })
          .setLngLat([longitude, latitude])
          .addTo(map.current!);

        setIsLocating(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setIsLocating(false);
        alert('Unable to get your location. Please enable location services.');
      },
      { enableHighAccuracy: true }
    );
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="absolute inset-0" />

      {/* Map controls overlay */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleLocate}
          disabled={isLocating}
          className="shadow-md"
        >
          <Navigation className={`w-4 h-4 mr-2 ${isLocating ? 'animate-pulse' : ''}`} />
          {isLocating ? 'Locating...' : 'Near Me'}
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setMapStyle(s => s === 'liberty' ? 'positron' : 'liberty')}
          className="shadow-md"
        >
          <Layers className="w-4 h-4 mr-2" />
          {mapStyle === 'liberty' ? 'Terrain' : 'Simple'}
        </Button>
      </div>

      {/* Trail count indicator */}
      <div className="absolute bottom-8 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-md z-10">
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4 text-forest" />
          <span className="font-medium">{trails.length} trails</span>
        </div>
      </div>
    </div>
  );
}
