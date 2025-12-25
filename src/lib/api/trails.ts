import type { Trail, MapBounds } from '../../types';

// Convert OSM way to Trail format
function osmToTrail(element: OsmElement): Trail | null {
  if (!element.geometry || element.geometry.length < 2) return null;

  const coords = element.geometry.map(g => [g.lon, g.lat] as [number, number]);
  const name = element.tags?.name || 'Unnamed Trail';

  // Calculate rough distance from coordinates
  let distance = 0;
  for (let i = 1; i < coords.length; i++) {
    distance += haversineDistance(coords[i - 1], coords[i]);
  }

  // Estimate difficulty from sac_scale
  const sacScale = element.tags?.sac_scale || '';
  let difficulty: Trail['difficulty'] = 'moderate';
  if (sacScale.includes('hiking')) difficulty = 'easy';
  else if (sacScale.includes('mountain_hiking')) difficulty = 'moderate';
  else if (sacScale.includes('demanding')) difficulty = 'hard';
  else if (sacScale.includes('alpine')) difficulty = 'expert';

  // Extract features from tags
  const features: string[] = [];
  if (element.tags?.waterway) features.push('waterfall');
  if (element.tags?.natural === 'water') features.push('lake');
  if (element.tags?.viewpoint === 'yes') features.push('views');

  return {
    id: `osm-${element.id}`,
    name,
    region: 'Oregon',
    geometry: {
      type: 'LineString',
      coordinates: coords,
    },
    distance_miles: Math.round(distance * 10) / 10,
    elevation_gain_ft: 0, // Will be calculated from elevation API
    elevation_loss_ft: 0,
    high_point_ft: 0,
    difficulty,
    surface: element.tags?.surface ? [element.tags.surface] : ['natural'],
    features,
    dog_friendly: element.tags?.dog !== 'no',
    permits_required: false,
    trailhead_coordinates: coords[0],
    source: 'osm',
    last_updated: new Date().toISOString(),
  };
}

interface OsmGeometry {
  lat: number;
  lon: number;
}

interface OsmElement {
  type: string;
  id: number;
  geometry?: OsmGeometry[];
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements: OsmElement[];
}

// Fetch trails from Overpass API
export async function fetchTrailsFromOverpass(bounds: MapBounds): Promise<Trail[]> {
  const bbox = `${bounds.south},${bounds.west},${bounds.north},${bounds.east}`;

  const query = `
    [out:json][timeout:25];
    (
      way["highway"="path"](${bbox});
      way["highway"="footway"](${bbox});
      way["highway"="track"]["tracktype"~"grade[1-3]"](${bbox});
      relation["route"="hiking"](${bbox});
    );
    out body geom;
  `;

  try {
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    if (!response.ok) {
      throw new Error(`Overpass API error: ${response.status}`);
    }

    const data: OverpassResponse = await response.json();
    const trails = data.elements
      .filter(el => el.type === 'way' && el.geometry)
      .map(osmToTrail)
      .filter((t): t is Trail => t !== null);

    return trails;
  } catch (error) {
    console.error('Failed to fetch trails from Overpass:', error);
    throw error;
  }
}

// Haversine distance calculation
function haversineDistance(coord1: [number, number], coord2: [number, number]): number {
  const R = 3959; // Earth's radius in miles
  const dLat = toRad(coord2[1] - coord1[1]);
  const dLon = toRad(coord2[0] - coord1[0]);
  const lat1 = toRad(coord1[1]);
  const lat2 = toRad(coord2[1]);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function toRad(deg: number): number {
  return deg * Math.PI / 180;
}

// Oregon regions with approximate centers
export const OREGON_REGIONS = {
  'Columbia River Gorge': { center: [-121.9, 45.6], zoom: 10 },
  'Mt. Hood': { center: [-121.7, 45.37], zoom: 10 },
  'Three Sisters': { center: [-121.77, 44.1], zoom: 10 },
  'Crater Lake': { center: [-122.1, 42.94], zoom: 10 },
  'Eagle Cap': { center: [-117.3, 45.16], zoom: 10 },
  'Silver Falls': { center: [-122.65, 44.88], zoom: 12 },
  'Smith Rock': { center: [-121.14, 44.37], zoom: 12 },
  'Oregon Coast': { center: [-124.0, 44.5], zoom: 9 },
} as const;
