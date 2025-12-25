export interface Trail {
  id: string;
  name: string;
  region: string;
  geometry: GeoJSON.LineString;
  distance_miles: number;
  elevation_gain_ft: number;
  elevation_loss_ft: number;
  high_point_ft: number;
  difficulty: 'easy' | 'moderate' | 'hard' | 'expert';
  surface: string[];
  features: string[];
  dog_friendly: boolean;
  permits_required: boolean;
  trailhead_coordinates: [number, number];
  source: 'usfs' | 'osm' | 'state_parks' | 'bundled';
  last_updated: string;
}

export interface WeatherData {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    weathercode: number[];
  };
}

export interface SavedTrip {
  id: string;
  trail_id: string;
  planned_date: string;
  weather_snapshot?: WeatherData;
  gear_checklist: GearItem[];
  notes: string;
  completed: boolean;
  photos: string[];
  rating?: number;
}

export interface GearItem {
  id: string;
  name: string;
  category: 'essentials' | 'clothing' | 'food' | 'safety' | 'comfort' | 'custom';
  required_conditions?: string[];
  packed: boolean;
}

export interface ElevationPoint {
  distance: number;
  elevation: number;
}

export interface TrailFilters {
  difficulty: string[];
  minDistance: number;
  maxDistance: number;
  minElevation: number;
  maxElevation: number;
  features: string[];
  dogFriendly: boolean | null;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}
