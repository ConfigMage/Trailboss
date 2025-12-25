# Claude Code Prompt for Trail Boss

Copy and paste everything below the line into Claude Code after running `claude` in this directory.

---

Build "Trail Boss" - an Oregon hiking companion web app. Read CLAUDE.md first for complete specifications.

## Quick Context
- React + Vite + Tailwind + MapLibre GL JS
- Free APIs only: Open-Meteo (weather/elevation), OpenStreetMap/Overpass (trails), OpenFreeMap (tiles)
- Key features: Trail map, weather forecasts, gear checklists, 3D topo model export (STL for 3D printing)
- Must work offline (PWA with service worker)
- Deploy to Vercel

## Your Task
1. **Read CLAUDE.md completely** - it has all API endpoints, data models, and implementation details
2. **Set up the project** with Vite, React, TypeScript, Tailwind
3. **Build in phases** as outlined in CLAUDE.md:
   - Phase 1: Core map with trail display
   - Phase 2: Weather integration and trip planning
   - Phase 3: 3D topo viewer and STL export (the "wow" feature)
   - Phase 4: Offline mode and polish
   - Phase 5: Deploy to Vercel

## Key Technical Decisions Already Made
- **MapLibre GL JS** not Mapbox (free, no key required for basic use)
- **Open-Meteo** for weather (completely free, no API key)
- **Overpass API** for trail data from OpenStreetMap
- **Three.js** for 3D terrain preview and STL generation
- **Zustand** for state (lightweight)
- **Workbox** for service worker

## Oregon Test Coordinates
- Eagle Cap Wilderness: 45.1619, -117.3017
- Mt. Hood: 45.3735, -121.6959
- Multnomah Falls: 45.5762, -122.1158

## What Success Looks Like
A user should be able to:
1. Open the app and see a beautiful map of Oregon trails
2. Click a trail and see details + weather forecast
3. Generate a gear checklist based on conditions
4. Select an area and export a 3D printable STL file
5. Use the app completely offline after first visit

Start with Phase 1 - get the map working with real trail data. Take your time and build it right.
