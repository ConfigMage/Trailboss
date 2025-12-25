import type { ElevationPoint } from '../../types';

interface ElevationResponse {
  elevation: number[];
}

// Fetch elevation for a list of coordinates using Open-Meteo
export async function fetchElevation(coordinates: [number, number][]): Promise<number[]> {
  // Open-Meteo elevation API accepts batches of coordinates
  const lats = coordinates.map(c => c[1]).join(',');
  const lons = coordinates.map(c => c[0]).join(',');

  const url = `https://api.open-meteo.com/v1/elevation?latitude=${lats}&longitude=${lons}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Elevation API error: ${response.status}`);
  }

  const data: ElevationResponse = await response.json();
  return data.elevation;
}

// Calculate elevation profile from trail coordinates
export async function calculateElevationProfile(
  coordinates: [number, number][]
): Promise<ElevationPoint[]> {
  // Sample coordinates if too many (API has limits)
  const maxPoints = 100;
  let sampledCoords = coordinates;

  if (coordinates.length > maxPoints) {
    const step = Math.ceil(coordinates.length / maxPoints);
    sampledCoords = coordinates.filter((_, i) => i % step === 0);
    // Always include the last point
    if (sampledCoords[sampledCoords.length - 1] !== coordinates[coordinates.length - 1]) {
      sampledCoords.push(coordinates[coordinates.length - 1]);
    }
  }

  const elevations = await fetchElevation(sampledCoords);

  // Calculate cumulative distance for each point
  let totalDistance = 0;
  const profile: ElevationPoint[] = [{
    distance: 0,
    elevation: metersToFeet(elevations[0]),
  }];

  for (let i = 1; i < sampledCoords.length; i++) {
    totalDistance += haversineDistance(sampledCoords[i - 1], sampledCoords[i]);
    profile.push({
      distance: Math.round(totalDistance * 100) / 100,
      elevation: metersToFeet(elevations[i]),
    });
  }

  return profile;
}

// Calculate total elevation gain and loss from profile
export function calculateElevationStats(profile: ElevationPoint[]): {
  gain: number;
  loss: number;
  highPoint: number;
} {
  let gain = 0;
  let loss = 0;
  let highPoint = profile[0]?.elevation || 0;

  for (let i = 1; i < profile.length; i++) {
    const diff = profile[i].elevation - profile[i - 1].elevation;
    if (diff > 0) gain += diff;
    else loss += Math.abs(diff);

    if (profile[i].elevation > highPoint) {
      highPoint = profile[i].elevation;
    }
  }

  return {
    gain: Math.round(gain),
    loss: Math.round(loss),
    highPoint: Math.round(highPoint),
  };
}

function metersToFeet(m: number): number {
  return m * 3.28084;
}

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

// Fetch elevation grid for 3D topo generation
export async function fetchElevationGrid(
  bounds: { north: number; south: number; east: number; west: number },
  resolution: number = 50
): Promise<number[][]> {
  const latStep = (bounds.north - bounds.south) / resolution;
  const lonStep = (bounds.east - bounds.west) / resolution;

  const coordinates: [number, number][] = [];

  for (let lat = bounds.south; lat <= bounds.north; lat += latStep) {
    for (let lon = bounds.west; lon <= bounds.east; lon += lonStep) {
      coordinates.push([lon, lat]);
    }
  }

  // Fetch in batches (API may have limits)
  const batchSize = 100;
  const allElevations: number[] = [];

  for (let i = 0; i < coordinates.length; i += batchSize) {
    const batch = coordinates.slice(i, i + batchSize);
    const elevations = await fetchElevation(batch);
    allElevations.push(...elevations);
  }

  // Convert to 2D grid
  const grid: number[][] = [];
  const cols = Math.ceil((bounds.east - bounds.west) / lonStep) + 1;

  for (let i = 0; i < allElevations.length; i += cols) {
    grid.push(allElevations.slice(i, i + cols));
  }

  return grid;
}
