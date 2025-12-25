import { useState } from 'react';
import { Filter, X, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../ui/Button';
import { useTrailStore } from '../../stores/trailStore';

const DIFFICULTIES = ['easy', 'moderate', 'hard', 'expert'] as const;
const FEATURES = ['waterfall', 'lake', 'views', 'wildflowers', 'forest', 'creek', 'glacier', 'ocean'];

export function TrailFilters() {
  const [isOpen, setIsOpen] = useState(false);
  const { filters, setFilters, resetFilters } = useTrailStore();

  const activeFilterCount =
    filters.difficulty.length +
    filters.features.length +
    (filters.dogFriendly !== null ? 1 : 0) +
    (filters.minDistance > 0 ? 1 : 0) +
    (filters.maxDistance < 50 ? 1 : 0) +
    (filters.minElevation > 0 ? 1 : 0) +
    (filters.maxElevation < 10000 ? 1 : 0);

  const toggleDifficulty = (diff: string) => {
    const current = filters.difficulty;
    if (current.includes(diff)) {
      setFilters({ difficulty: current.filter(d => d !== diff) });
    } else {
      setFilters({ difficulty: [...current, diff] });
    }
  };

  const toggleFeature = (feature: string) => {
    const current = filters.features;
    if (current.includes(feature)) {
      setFilters({ features: current.filter(f => f !== feature) });
    } else {
      setFilters({ features: [...current, feature] });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-forest" />
          <span className="font-medium">Filters</span>
          {activeFilterCount > 0 && (
            <span className="bg-forest text-white text-xs px-2 py-0.5 rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>

      {isOpen && (
        <div className="p-4 pt-0 border-t border-gray-100">
          {/* Difficulty */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty
            </label>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  onClick={() => toggleDifficulty(diff)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    filters.difficulty.includes(diff)
                      ? 'bg-forest text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {diff.charAt(0).toUpperCase() + diff.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Distance */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Distance: {filters.minDistance} - {filters.maxDistance} miles
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="range"
                min="0"
                max="50"
                value={filters.minDistance}
                onChange={(e) => setFilters({ minDistance: Number(e.target.value) })}
                className="flex-1 accent-forest"
              />
              <input
                type="range"
                min="0"
                max="50"
                value={filters.maxDistance}
                onChange={(e) => setFilters({ maxDistance: Number(e.target.value) })}
                className="flex-1 accent-forest"
              />
            </div>
          </div>

          {/* Elevation */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Elevation Gain: {filters.minElevation.toLocaleString()} - {filters.maxElevation.toLocaleString()} ft
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="range"
                min="0"
                max="10000"
                step="100"
                value={filters.minElevation}
                onChange={(e) => setFilters({ minElevation: Number(e.target.value) })}
                className="flex-1 accent-forest"
              />
              <input
                type="range"
                min="0"
                max="10000"
                step="100"
                value={filters.maxElevation}
                onChange={(e) => setFilters({ maxElevation: Number(e.target.value) })}
                className="flex-1 accent-forest"
              />
            </div>
          </div>

          {/* Features */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Features
            </label>
            <div className="flex flex-wrap gap-2">
              {FEATURES.map((feature) => (
                <button
                  key={feature}
                  onClick={() => toggleFeature(feature)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    filters.features.includes(feature)
                      ? 'bg-lake text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {feature}
                </button>
              ))}
            </div>
          </div>

          {/* Dog Friendly */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dog Friendly
            </label>
            <div className="flex gap-2">
              {[
                { value: null, label: 'Any' },
                { value: true, label: 'Yes' },
                { value: false, label: 'No' },
              ].map(({ value, label }) => (
                <button
                  key={String(value)}
                  onClick={() => setFilters({ dogFriendly: value })}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    filters.dogFriendly === value
                      ? 'bg-forest text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Reset */}
          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="w-full text-red-600 hover:bg-red-50"
            >
              <X className="w-4 h-4 mr-2" />
              Clear All Filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
