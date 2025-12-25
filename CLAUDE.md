# Trail Boss - Oregon Hiking Companion

## Project Overview
Build a gorgeous, offline-capable web app for planning Oregon hiking adventures. Not just another AllTrails clone - this one generates personalized trip planning tools, dynamic gear checklists based on conditions, and creates shareable "adventure cards" for social media. The signature feature: 3D printable topographic models of any trail.

## Target User
Outdoor enthusiasts in Oregon who want a free, privacy-respecting hiking companion that works offline and provides unique features like 3D topo exports.

## Tech Stack
- **Framework**: React 18+ with Vite
- **Styling**: Tailwind CSS
- **Mapping**: MapLibre GL JS (free, open-source Mapbox alternative)
- **State Management**: Zustand (lightweight)
- **Offline**: Service Worker + IndexedDB via Workbox
- **3D Rendering**: Three.js (for topo preview and STL generation)
- **Deployment**: Vercel (free tier)
- **Database**: Supabase (optional, for saved trips - can work fully offline)

## API Sources (All Free, No Keys Required for Basic Use)

### Trail Data
1. **USFS National Forest System Trails**
   - ArcGIS REST API: `https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TrailNFSPublic_01/MapServer`
   - Returns trail geometry, difficulty, surface type, allowed uses
   - Query by bounding box for Oregon national forests

2. **OpenStreetMap via Overpass API**
   - Endpoint: `https://overpass-api.de/api/interpreter`
   - Query: `[out:json];way["highway"="path"]["sac_scale"](bbox);out geom;`
   - Excellent coverage of hiking trails with difficulty ratings
   - Use for state parks, BLM lands, local trails

3. **Oregon State Parks** (static dataset)
   - Download GeoJSON from Oregon Spatial Data Library
   - Pre-bundle popular trails in the app

### Weather & Conditions
1. **Open-Meteo** (No API key required!)
   - Weather: `https://api.open-meteo.com/v1/forecast`
   - Elevation: `https://api.open-meteo.com/v1/elevation`
   - Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
   - Parameters: temperature, precipitation, wind, snow depth, UV index
   - 16-day forecasts available

### Mapping Tiles
1. **MapLibre + OpenFreeMap** (completely free)
   - Style URL: `https://tiles.openfreemap.org/styles/liberty/style.json`
   - Terrain tiles for 3D: `https://api.maptiler.com/tiles/terrain-rgb-v2/{z}/{x}/{y}.webp`
   - Note: MapTiler has a free tier (100k requests/month)

2. **Alternative: Stadia Maps** (free tier)
   - Outdoors style with contours
   - 200k free requests/month

### Elevation Data (for 3D models)
1. **Open-Meteo Elevation API**
   - Batch queries for trail profiles
   - 90m resolution globally

2. **Terrain RGB Tiles**
   - Decode elevation from RGB values
   - Used for 3D terrain visualization

## Core Features

### 1. Trail Discovery Map
- Interactive MapLibre map centered on Oregon
- Filter by: difficulty, distance, elevation gain, dog-friendly, waterfall
- Cluster markers at low zoom, individual trails at high zoom
- Trail cards on click with quick stats
- "Near Me" button using geolocation

### 2. Trail Detail View
- Hero image (from Wikimedia Commons or user uploads)
- Stats: distance, elevation gain/loss, estimated time, difficulty
- Interactive elevation profile chart (Recharts)
- Turn-by-turn waypoints
- Weather forecast for trail location (next 7 days)
- "Best time to go" indicator based on weather patterns
- Download for offline button

### 3. Dynamic Gear Checklist Generator
Based on:
- Trail difficulty and length
- Current/forecasted weather
- Season
- Day hike vs overnight

Categories:
- The Ten Essentials (always included)
- Weather-specific (rain gear, sun protection, etc.)
- Terrain-specific (trekking poles, gaiters, etc.)
- Optional comfort items

Checklist is interactive - users can check off items, add custom items

### 4. Trip Planner
- Select trail + date
- Auto-fetch weather forecast
- Generate packing list
- Estimated timeline with sunrise/sunset
- Emergency contacts template
- Share trip plan via link or export to PDF

### 5. Adventure Card Generator
Create beautiful shareable graphics with:
- Trail name and location
- Key stats (distance, elevation, time)
- User's uploaded photo or trail stock image
- Date completed
- Personal notes/rating

Export as PNG for social media (Instagram story size: 1080x1920)

### 6. 3D Topographic Model Export (The "Wow" Feature)
- Select any area on the map
- Fetch elevation data from terrain tiles
- Preview 3D model in browser using Three.js
- Adjust vertical exaggeration
- Export as STL file for 3D printing
- Options: base thickness, model size, include trail path as raised line

### 7. Offline Mode
- Save individual trails to IndexedDB
- Cache map tiles for saved trail areas
- Offline gear checklists
- Sync when back online

### 8. GPX Support
- Import GPX files to view custom routes
- Export trails as GPX for GPS devices
- Parse and display GPX elevation profiles

## Data Models

### Trail
```typescript
interface Trail {
  id: string;
  name: string;
  region: string; // "Mt. Hood", "Columbia Gorge", etc.
  geometry: GeoJSON.LineString;
  distance_miles: number;
  elevation_gain_ft: number;
  elevation_loss_ft: number;
  high_point_ft: number;
  difficulty: 'easy' | 'moderate' | 'hard' | 'expert';
  surface: string[];
  features: string[]; // "waterfall", "lake", "views", "wildflowers"
  dog_friendly: boolean;
  permits_required: boolean;
  trailhead_coordinates: [number, number];
  source: 'usfs' | 'osm' | 'state_parks';
  last_updated: string;
}
```

### SavedTrip
```typescript
interface SavedTrip {
  id: string;
  trail_id: string;
  planned_date: string;
  weather_snapshot: WeatherData;
  gear_checklist: GearItem[];
  notes: string;
  completed: boolean;
  photos: string[]; // base64 or URLs
  rating: number;
}
```

### GearItem
```typescript
interface GearItem {
  id: string;
  name: string;
  category: 'essentials' | 'clothing' | 'food' | 'safety' | 'comfort' | 'custom';
  required_conditions?: string[]; // "rain", "snow", "overnight"
  packed: boolean;
}
```

## UI/UX Guidelines

### Design Language
- **Colors**: Forest greens, earth tones, accent of Oregon blue
  - Primary: `#2D5A3D` (forest green)
  - Secondary: `#8B7355` (trail brown)
  - Accent: `#4A90A4` (mountain lake blue)
  - Background: `#F5F3EF` (parchment)
  - Dark mode: Deep forest at night theme

- **Typography**: 
  - Headers: "Outfit" or "DM Sans" (modern, readable)
  - Body: System fonts for performance

- **Icons**: Lucide React (hiking, mountain, tree, sun, cloud, etc.)

### Mobile-First
- Bottom navigation on mobile
- Swipe gestures for trail cards
- Large touch targets for outdoor use with gloves
- High contrast mode option

### Offline Indicators
- Clear visual state for offline mode
- Show which trails are available offline
- Sync status indicator

## File Structure
```
trail-boss/
├── public/
│   ├── icons/
│   ├── manifest.json
│   └── sw.js
├── src/
│   ├── components/
│   │   ├── map/
│   │   │   ├── TrailMap.tsx
│   │   │   ├── TrailMarker.tsx
│   │   │   └── ElevationProfile.tsx
│   │   ├── trails/
│   │   │   ├── TrailCard.tsx
│   │   │   ├── TrailDetail.tsx
│   │   │   └── TrailFilters.tsx
│   │   ├── planner/
│   │   │   ├── TripPlanner.tsx
│   │   │   ├── GearChecklist.tsx
│   │   │   └── WeatherForecast.tsx
│   │   ├── topo/
│   │   │   ├── TopoViewer.tsx      # Three.js 3D preview
│   │   │   ├── TopoExporter.tsx    # STL generation
│   │   │   └── TopoControls.tsx
│   │   ├── social/
│   │   │   └── AdventureCard.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       └── Modal.tsx
│   ├── hooks/
│   │   ├── useTrails.ts
│   │   ├── useWeather.ts
│   │   ├── useOffline.ts
│   │   └── useGeolocation.ts
│   ├── lib/
│   │   ├── api/
│   │   │   ├── trails.ts       # USFS + OSM fetching
│   │   │   ├── weather.ts      # Open-Meteo
│   │   │   └── elevation.ts    # Elevation queries
│   │   ├── stl-generator.ts    # STL file creation
│   │   ├── gpx-parser.ts
│   │   └── gear-logic.ts       # Checklist generation
│   ├── stores/
│   │   ├── trailStore.ts
│   │   └── tripStore.ts
│   ├── data/
│   │   ├── oregon-trails.json  # Pre-bundled popular trails
│   │   └── gear-items.json     # Base gear database
│   ├── App.tsx
│   └── main.tsx
├── CLAUDE.md
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── vercel.json
```

## Implementation Priority

### Phase 1: Core Map & Trails (Hours 1-3)
1. Set up Vite + React + Tailwind
2. MapLibre integration with OpenFreeMap tiles
3. Fetch and display USFS trails for Oregon
4. Basic trail cards and filtering
5. Trail detail view with stats

### Phase 2: Weather & Planning (Hours 3-5)
1. Open-Meteo weather integration
2. Elevation profile charts
3. Gear checklist generator
4. Trip planner with date selection

### Phase 3: 3D Topo Export (Hours 5-7)
1. Three.js terrain visualization
2. Elevation data fetching for selected area
3. STL file generation
4. Download functionality
5. Vertical exaggeration controls

### Phase 4: Polish & Offline (Hours 7-9)
1. Service worker setup
2. IndexedDB for saved trails
3. Adventure card generator
4. GPX import/export
5. PWA manifest

### Phase 5: Final Touches (Hours 9-10)
1. Dark mode
2. Accessibility audit
3. Performance optimization
4. Deploy to Vercel

## API Examples

### Open-Meteo Weather Request
```javascript
const getWeather = async (lat, lon) => {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weathercode&timezone=America/Los_Angeles&forecast_days=7`;
  const res = await fetch(url);
  return res.json();
};
```

### Overpass API Trail Query
```javascript
const getTrails = async (bbox) => {
  const query = `
    [out:json][timeout:25];
    (
      way["highway"="path"]["sac_scale"](${bbox});
      way["highway"="footway"]["sac_scale"](${bbox});
      relation["route"="hiking"](${bbox});
    );
    out body geom;
  `;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: query
  });
  return res.json();
};
```

### STL Generation Approach
```javascript
// Using Three.js to generate STL
import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter';

const generateSTL = (elevationGrid, options) => {
  const geometry = new THREE.PlaneGeometry(
    options.width, 
    options.height, 
    elevationGrid[0].length - 1, 
    elevationGrid.length - 1
  );
  
  // Apply elevation to vertices
  const positions = geometry.attributes.position.array;
  for (let i = 0; i < positions.length; i += 3) {
    const x = Math.floor((i / 3) % elevationGrid[0].length);
    const y = Math.floor((i / 3) / elevationGrid[0].length);
    positions[i + 2] = elevationGrid[y]?.[x] * options.verticalExaggeration || 0;
  }
  
  geometry.computeVertexNormals();
  
  // Add base
  // ... base geometry creation
  
  const exporter = new STLExporter();
  return exporter.parse(mesh, { binary: true });
};
```

## Oregon-Specific Content

### Regions to Pre-load
- Columbia River Gorge
- Mt. Hood National Forest
- Crater Lake National Park
- Three Sisters Wilderness
- Eagle Cap Wilderness (user's favorite!)
- Silver Falls State Park
- Smith Rock State Park
- Steens Mountain
- Oregon Coast Trail sections

### Popular Trails to Bundle
Include GeoJSON for top 50 Oregon trails to ensure they work offline from day one.

## Testing Checklist
- [ ] Map loads and displays trails
- [ ] Trail filtering works
- [ ] Weather data fetches correctly
- [ ] Elevation profile renders
- [ ] Gear checklist generates based on conditions
- [ ] 3D topo preview renders
- [ ] STL export downloads valid file
- [ ] Offline mode works (airplane mode test)
- [ ] GPX import/export works
- [ ] Adventure card generates and downloads
- [ ] Mobile responsive on various screen sizes
- [ ] PWA installs correctly

## Notes for Claude Code

1. **Start with the map** - it's the foundation. Get MapLibre working first.

2. **Use real Oregon coordinates** for testing:
   - Mt. Hood: 45.3735, -121.6959
   - Multnomah Falls: 45.5762, -122.1158
   - Eagle Cap: 45.1619, -117.3017
   - Crater Lake: 42.9446, -122.1090

3. **The 3D topo feature is the differentiator** - spend time making it polished. Users should be able to go from "I like this trail" to "I have an STL file" in under 30 seconds.

4. **Offline is critical** - hikers often have no signal. Test thoroughly.

5. **Keep bundle size reasonable** - lazy load Three.js, only load trail data for visible map area.

## Environment Variables (for Vercel)
```
# Optional - app works without these
VITE_MAPTILER_KEY=your_key_here  # Only if using MapTiler terrain tiles
VITE_SUPABASE_URL=your_url       # Only if adding user accounts
VITE_SUPABASE_ANON_KEY=your_key  # Only if adding user accounts
```

## Success Criteria
The app should:
1. Load fast (< 3s on 3G)
2. Work completely offline after first visit
3. Generate a valid, printable STL file
4. Look professional enough to show to friends
5. Actually be useful for planning a real hike
