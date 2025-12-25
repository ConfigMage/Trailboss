import { useState, useMemo } from 'react';
import {
  X,
  Mountain,
  Route,
  Timer,
  TrendingUp,
  MapPin,
  Dog,
  AlertTriangle,
  Calendar,
  Download,
  Printer,
  Share2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { DifficultyBadge, Badge } from '../ui/Badge';
import { ElevationProfile } from '../map/ElevationProfile';
import { WeatherForecast } from '../planner/WeatherForecast';
import { GearChecklist } from '../planner/GearChecklist';
import { useWeather } from '../../hooks/useWeather';
import { useElevation } from '../../hooks/useElevation';
import { generateGearChecklist } from '../../lib/gear-logic';
import type { Trail, GearItem } from '../../types';

interface TrailDetailProps {
  trail: Trail;
  onClose: () => void;
  onOpenTopo: () => void;
}

export function TrailDetail({ trail, onClose, onOpenTopo }: TrailDetailProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'gear' | 'plan'>('overview');
  const [gearItems, setGearItems] = useState<GearItem[]>([]);

  const coords = trail.geometry.coordinates as [number, number][];
  const { weather, isLoading: weatherLoading } = useWeather(
    trail.trailhead_coordinates[1],
    trail.trailhead_coordinates[0]
  );
  const { profile, isLoading: elevationLoading } = useElevation(coords);

  // Generate gear checklist when weather is loaded
  useMemo(() => {
    if (weather && gearItems.length === 0) {
      setGearItems(generateGearChecklist(trail, weather));
    }
  }, [weather, trail, gearItems.length]);

  // Estimated hiking time
  const estimatedTime = useMemo(() => {
    const mins = Math.round(trail.distance_miles * 30 + trail.elevation_gain_ft / 500 * 30);
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return hours > 0 ? `${hours}h ${remainingMins}m` : `${remainingMins}m`;
  }, [trail]);

  const handleToggleGear = (itemId: string) => {
    setGearItems(items =>
      items.map(item =>
        item.id === itemId ? { ...item, packed: !item.packed } : item
      )
    );
  };

  const handleAddGear = (item: GearItem) => {
    setGearItems(items => [...items, item]);
  };

  const handleRemoveGear = (itemId: string) => {
    setGearItems(items => items.filter(item => item.id !== itemId));
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'gear', label: 'Gear' },
    { id: 'plan', label: 'Plan Trip' },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 md:relative md:inset-auto flex flex-col bg-white md:rounded-2xl md:shadow-2xl md:max-h-[90vh] overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-forest to-forest-light text-white">
        <div className="flex-1 min-w-0 pr-4">
          <h2 className="text-xl font-bold truncate">{trail.name}</h2>
          <div className="flex items-center gap-2 mt-1 text-white/80 text-sm">
            <MapPin className="w-4 h-4" />
            <span>{trail.region}</span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="!text-white hover:!bg-white/20 shrink-0"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Quick stats bar */}
      <div className="grid grid-cols-4 gap-2 p-3 bg-parchment border-b border-gray-100">
        <div className="flex flex-col items-center">
          <Route className="w-5 h-5 text-forest mb-1" />
          <span className="text-sm font-semibold">{trail.distance_miles} mi</span>
          <span className="text-xs text-gray-500">Distance</span>
        </div>
        <div className="flex flex-col items-center">
          <TrendingUp className="w-5 h-5 text-forest mb-1" />
          <span className="text-sm font-semibold">{trail.elevation_gain_ft.toLocaleString()} ft</span>
          <span className="text-xs text-gray-500">Gain</span>
        </div>
        <div className="flex flex-col items-center">
          <Mountain className="w-5 h-5 text-forest mb-1" />
          <span className="text-sm font-semibold">{trail.high_point_ft.toLocaleString()} ft</span>
          <span className="text-xs text-gray-500">High Point</span>
        </div>
        <div className="flex flex-col items-center">
          <Timer className="w-5 h-5 text-forest mb-1" />
          <span className="text-sm font-semibold">{estimatedTime}</span>
          <span className="text-xs text-gray-500">Est. Time</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-forest border-b-2 border-forest'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              <DifficultyBadge difficulty={trail.difficulty} />
              {trail.features.map(feature => (
                <Badge key={feature} variant="info">
                  {feature}
                </Badge>
              ))}
              {trail.dog_friendly && (
                <Badge>
                  <Dog className="w-3 h-3 mr-1" />
                  Dog Friendly
                </Badge>
              )}
              {trail.permits_required && (
                <Badge variant="warning">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Permit Required
                </Badge>
              )}
            </div>

            {/* Elevation Profile */}
            {elevationLoading ? (
              <div className="h-48 bg-gray-50 rounded-lg animate-pulse" />
            ) : (
              <ElevationProfile data={profile} />
            )}

            {/* Weather */}
            {weatherLoading ? (
              <div className="h-32 bg-gray-50 rounded-lg animate-pulse" />
            ) : weather ? (
              <WeatherForecast weather={weather} />
            ) : null}

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Button variant="secondary" onClick={onOpenTopo}>
                <Printer className="w-4 h-4 mr-2" />
                3D Topo Model
              </Button>
              <Button variant="secondary">
                <Download className="w-4 h-4 mr-2" />
                Download GPX
              </Button>
            </div>
          </div>
        )}

        {activeTab === 'gear' && (
          <GearChecklist
            items={gearItems}
            onToggle={handleToggleGear}
            onAdd={handleAddGear}
            onRemove={handleRemoveGear}
          />
        )}

        {activeTab === 'plan' && (
          <div className="space-y-4">
            <div className="p-4 bg-parchment rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-forest" />
                Plan Your Trip
              </h4>
              <input
                type="date"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest"
              />
            </div>

            <div className="p-4 bg-parchment rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Trail Notes</h4>
              <textarea
                placeholder="Add your notes, goals, or reminders..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest resize-none"
                rows={4}
              />
            </div>

            <Button className="w-full">
              <Share2 className="w-4 h-4 mr-2" />
              Share Trip Plan
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
