import { Mountain, Route, Timer, Dog, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { DifficultyBadge, Badge } from '../ui/Badge';
import type { Trail } from '../../types';

interface TrailCardProps {
  trail: Trail;
  onClick: () => void;
  compact?: boolean;
}

export function TrailCard({ trail, onClick, compact = false }: TrailCardProps) {
  const estimatedTime = Math.round(trail.distance_miles * 30 + trail.elevation_gain_ft / 500 * 30);
  const hours = Math.floor(estimatedTime / 60);
  const mins = estimatedTime % 60;
  const timeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  if (compact) {
    return (
      <Card
        variant="elevated"
        className="cursor-pointer hover:ring-2 hover:ring-forest/20"
        onClick={onClick}
      >
        <CardContent className="p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{trail.name}</h3>
              <p className="text-sm text-gray-500">{trail.region}</p>
            </div>
            <DifficultyBadge difficulty={trail.difficulty} />
          </div>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <Route className="w-3.5 h-3.5" />
              {trail.distance_miles} mi
            </span>
            <span className="flex items-center gap-1">
              <Mountain className="w-3.5 h-3.5" />
              {trail.elevation_gain_ft.toLocaleString()} ft
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      variant="elevated"
      className="cursor-pointer hover:ring-2 hover:ring-forest/20"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">{trail.name}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{trail.region}</p>
          </div>
          <DifficultyBadge difficulty={trail.difficulty} />
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="flex flex-col items-center p-2 bg-parchment rounded-lg">
            <Route className="w-5 h-5 text-forest mb-1" />
            <span className="text-sm font-medium">{trail.distance_miles} mi</span>
          </div>
          <div className="flex flex-col items-center p-2 bg-parchment rounded-lg">
            <Mountain className="w-5 h-5 text-forest mb-1" />
            <span className="text-sm font-medium">{trail.elevation_gain_ft.toLocaleString()} ft</span>
          </div>
          <div className="flex flex-col items-center p-2 bg-parchment rounded-lg">
            <Timer className="w-5 h-5 text-forest mb-1" />
            <span className="text-sm font-medium">{timeStr}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {trail.features.slice(0, 3).map((feature) => (
            <Badge key={feature} variant="info" size="sm">
              {feature}
            </Badge>
          ))}
          {trail.dog_friendly && (
            <Badge variant="default" size="sm">
              <Dog className="w-3 h-3 mr-1" />
              Dog Friendly
            </Badge>
          )}
          {trail.permits_required && (
            <Badge variant="warning" size="sm">
              <AlertTriangle className="w-3 h-3 mr-1" />
              Permit Required
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
