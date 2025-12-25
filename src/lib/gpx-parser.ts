import type { Trail } from '../types';

interface GPXPoint {
  lat: number;
  lon: number;
  ele?: number;
}

interface GPXTrack {
  name: string;
  points: GPXPoint[];
}

// Parse GPX file content
export function parseGPX(gpxContent: string): GPXTrack[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(gpxContent, 'application/xml');

  const tracks: GPXTrack[] = [];

  // Parse <trk> elements
  const trkElements = doc.querySelectorAll('trk');
  trkElements.forEach((trk) => {
    const name = trk.querySelector('name')?.textContent || 'Imported Track';
    const points: GPXPoint[] = [];

    const trkpts = trk.querySelectorAll('trkpt');
    trkpts.forEach((pt) => {
      const lat = parseFloat(pt.getAttribute('lat') || '0');
      const lon = parseFloat(pt.getAttribute('lon') || '0');
      const ele = pt.querySelector('ele')?.textContent;

      points.push({
        lat,
        lon,
        ele: ele ? parseFloat(ele) : undefined,
      });
    });

    if (points.length > 0) {
      tracks.push({ name, points });
    }
  });

  // Parse <rte> elements (routes)
  const rteElements = doc.querySelectorAll('rte');
  rteElements.forEach((rte) => {
    const name = rte.querySelector('name')?.textContent || 'Imported Route';
    const points: GPXPoint[] = [];

    const rtepts = rte.querySelectorAll('rtept');
    rtepts.forEach((pt) => {
      const lat = parseFloat(pt.getAttribute('lat') || '0');
      const lon = parseFloat(pt.getAttribute('lon') || '0');
      const ele = pt.querySelector('ele')?.textContent;

      points.push({
        lat,
        lon,
        ele: ele ? parseFloat(ele) : undefined,
      });
    });

    if (points.length > 0) {
      tracks.push({ name, points });
    }
  });

  return tracks;
}

// Convert GPX track to Trail format
export function gpxToTrail(track: GPXTrack): Trail {
  const coords = track.points.map(p => [p.lon, p.lat] as [number, number]);

  // Calculate distance
  let distance = 0;
  for (let i = 1; i < coords.length; i++) {
    distance += haversineDistance(coords[i - 1], coords[i]);
  }

  // Calculate elevation stats if available
  let elevGain = 0;
  let elevLoss = 0;
  let highPoint = -Infinity;

  if (track.points[0]?.ele !== undefined) {
    for (let i = 1; i < track.points.length; i++) {
      const prev = track.points[i - 1].ele!;
      const curr = track.points[i].ele!;
      const diff = curr - prev;

      if (diff > 0) elevGain += diff;
      else elevLoss += Math.abs(diff);

      if (curr > highPoint) highPoint = curr;
    }
  }

  return {
    id: `gpx-${Date.now()}`,
    name: track.name,
    region: 'Imported',
    geometry: {
      type: 'LineString',
      coordinates: coords,
    },
    distance_miles: Math.round(distance * 10) / 10,
    elevation_gain_ft: Math.round(elevGain * 3.28084),
    elevation_loss_ft: Math.round(elevLoss * 3.28084),
    high_point_ft: highPoint !== -Infinity ? Math.round(highPoint * 3.28084) : 0,
    difficulty: 'moderate',
    surface: ['natural'],
    features: [],
    dog_friendly: true,
    permits_required: false,
    trailhead_coordinates: coords[0],
    source: 'osm',
    last_updated: new Date().toISOString(),
  };
}

// Export trail as GPX format
export function trailToGPX(trail: Trail): string {
  const coords = trail.geometry.coordinates as [number, number][];

  const trkpts = coords
    .map(([lon, lat]) => `      <trkpt lat="${lat}" lon="${lon}"></trkpt>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Trail Boss"
  xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${escapeXml(trail.name)}</name>
    <desc>Trail exported from Trail Boss - Oregon Hiking Companion</desc>
    <time>${new Date().toISOString()}</time>
  </metadata>
  <trk>
    <name>${escapeXml(trail.name)}</name>
    <type>hiking</type>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function haversineDistance(coord1: [number, number], coord2: [number, number]): number {
  const R = 3959;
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

export function downloadGPX(gpxContent: string, filename: string) {
  const blob = new Blob([gpxContent], { type: 'application/gpx+xml' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
