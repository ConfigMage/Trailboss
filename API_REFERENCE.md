# Trail Boss API Reference

Quick reference for all APIs used in Trail Boss. All are free and most require no API key.

---

## 1. Open-Meteo (Weather & Elevation)

### Weather Forecast
```
GET https://api.open-meteo.com/v1/forecast
```

**Parameters:**
- `latitude` (required): Decimal degrees
- `longitude` (required): Decimal degrees  
- `daily`: Comma-separated list of variables
- `timezone`: e.g., "America/Los_Angeles"
- `forecast_days`: 1-16

**Example:**
```bash
curl "https://api.open-meteo.com/v1/forecast?latitude=45.37&longitude=-121.70&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weathercode,uv_index_max&timezone=America/Los_Angeles&forecast_days=7"
```

**Response:**
```json
{
  "daily": {
    "time": ["2024-01-15", "2024-01-16", ...],
    "temperature_2m_max": [45.2, 48.1, ...],
    "temperature_2m_min": [32.1, 35.4, ...],
    "precipitation_sum": [0.1, 0.0, ...],
    "weathercode": [3, 0, ...]
  }
}
```

**Weather Codes:**
- 0: Clear sky
- 1-3: Mainly clear to overcast
- 45-48: Fog
- 51-67: Rain/drizzle
- 71-77: Snow
- 80-82: Rain showers
- 85-86: Snow showers
- 95-99: Thunderstorm

### Elevation API
```
GET https://api.open-meteo.com/v1/elevation
```

**Example:**
```bash
curl "https://api.open-meteo.com/v1/elevation?latitude=45.37,45.38,45.39&longitude=-121.70,-121.71,-121.72"
```

**Response:**
```json
{
  "elevation": [1234.5, 1456.2, 1678.9]
}
```

### Geocoding
```
GET https://geocoding-api.open-meteo.com/v1/search
```

**Example:**
```bash
curl "https://geocoding-api.open-meteo.com/v1/search?name=Eagle%20Cap&count=5"
```

---

## 2. Overpass API (OpenStreetMap Trails)

### Endpoint
```
POST https://overpass-api.de/api/interpreter
```

### Query Hiking Trails in Bounding Box
```
[out:json][timeout:30];
(
  way["highway"="path"]({{bbox}});
  way["highway"="footway"]({{bbox}});
  way["highway"="track"]["tracktype"="grade1"]({{bbox}});
  relation["route"="hiking"]({{bbox}});
);
out body geom;
```

Replace `{{bbox}}` with: `south,west,north,east`

**Example for Mt. Hood area:**
```bash
curl -X POST "https://overpass-api.de/api/interpreter" \
  -d '[out:json][timeout:30];
      (
        way["highway"="path"](45.2,-121.9,45.5,-121.5);
        way["highway"="footway"](45.2,-121.9,45.5,-121.5);
      );
      out body geom;'
```

### Useful OSM Tags for Trails
- `sac_scale`: Hiking difficulty (hiking, mountain_hiking, demanding_mountain_hiking, alpine_hiking)
- `trail_visibility`: excellent, good, intermediate, bad, horrible
- `surface`: ground, gravel, paved, etc.
- `name`: Trail name
- `distance`: Trail length (sometimes)

---

## 3. USFS National Forest Trails

### ArcGIS REST Endpoint
```
https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TrailNFSPublic_01/MapServer/0/query
```

**Parameters:**
- `where`: SQL where clause (e.g., `ADMIN_ORG LIKE '%Oregon%'`)
- `geometry`: Bounding box as JSON
- `geometryType`: `esriGeometryEnvelope`
- `spatialRel`: `esriSpatialRelIntersects`
- `outFields`: `*` or specific fields
- `f`: `geojson` or `json`

**Example:**
```bash
curl "https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TrailNFSPublic_01/MapServer/0/query?where=1%3D1&geometry=%7B%22xmin%22%3A-122%2C%22ymin%22%3A45%2C%22xmax%22%3A-121%2C%22ymax%22%3A46%7D&geometryType=esriGeometryEnvelope&spatialRel=esriSpatialRelIntersects&outFields=*&f=geojson"
```

**Useful Fields:**
- `TRAIL_NAME`: Official trail name
- `TRAIL_NO`: Trail number
- `TRAIL_TYPE`: Type classification
- `TRAIL_CLASS`: Difficulty/development class
- `SURFACE_TYPE`: Trail surface
- `ALLOWED_HIKE`: Is hiking allowed (Yes/No)
- `SHAPE_LEN`: Trail length in meters

---

## 4. Map Tiles

### OpenFreeMap (Completely Free)
```
Style: https://tiles.openfreemap.org/styles/liberty/style.json
```

**MapLibre Usage:**
```javascript
const map = new maplibregl.Map({
  container: 'map',
  style: 'https://tiles.openfreemap.org/styles/liberty/style.json',
  center: [-121.7, 45.4],
  zoom: 10
});
```

### MapTiler Terrain (Free Tier: 100k/month)
```
Terrain RGB: https://api.maptiler.com/tiles/terrain-rgb-v2/{z}/{x}/{y}.webp?key=YOUR_KEY
```

**Decode Elevation from RGB:**
```javascript
function rgbToElevation(r, g, b) {
  return -10000 + ((r * 256 * 256 + g * 256 + b) * 0.1);
}
```

### Stadia Maps Outdoors (Free Tier: 200k/month)
```
https://tiles.stadiamaps.com/styles/outdoors.json
```

---

## 5. Terrain2STL Approach (For 3D Printing)

### TouchTerrain API (Alternative)
```
https://touchterrain.geol.iastate.edu/
```

Can generate STL directly, but for in-app generation use Three.js:

### Three.js STL Generation
```javascript
import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter';

function createTerrainMesh(elevationData, width, height, exaggeration = 2) {
  const geometry = new THREE.PlaneGeometry(
    width, height,
    elevationData[0].length - 1,
    elevationData.length - 1
  );
  
  const positions = geometry.attributes.position.array;
  for (let i = 0, j = 0; i < positions.length; i += 3, j++) {
    const row = Math.floor(j / elevationData[0].length);
    const col = j % elevationData[0].length;
    positions[i + 2] = (elevationData[row]?.[col] || 0) * exaggeration;
  }
  
  geometry.computeVertexNormals();
  
  const material = new THREE.MeshStandardMaterial({ color: 0x88aa88 });
  return new THREE.Mesh(geometry, material);
}

function exportSTL(mesh) {
  const exporter = new STLExporter();
  const stl = exporter.parse(mesh, { binary: true });
  
  const blob = new Blob([stl], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = 'terrain.stl';
  link.click();
}
```

---

## Rate Limits & Best Practices

| API | Rate Limit | Notes |
|-----|-----------|-------|
| Open-Meteo | 10,000/day free | No key needed |
| Overpass | ~10 req/min | Cache results! |
| USFS ArcGIS | Generous | Cache results |
| OpenFreeMap | Unlimited | Self-hosted option |
| MapTiler | 100k/month | Need free key |
| Stadia | 200k/month | Need free key |

### Caching Strategy
1. Cache trail data in IndexedDB (changes rarely)
2. Cache weather for 1 hour
3. Cache map tiles with service worker
4. Pre-fetch popular Oregon regions

---

## Testing Coordinates

| Location | Latitude | Longitude |
|----------|----------|-----------|
| Eagle Cap Wilderness | 45.1619 | -117.3017 |
| Mt. Hood Summit | 45.3735 | -121.6959 |
| Multnomah Falls | 45.5762 | -122.1158 |
| Crater Lake | 42.9446 | -122.1090 |
| Three Sisters | 44.1030 | -121.7690 |
| Smith Rock | 44.3682 | -121.1380 |
| Silver Falls | 44.8776 | -122.6542 |
| Steens Mountain | 42.6386 | -118.5783 |
