import { useState, useCallback } from 'react';
import { Mountain, Map, Compass, Menu, X } from 'lucide-react';
import { TrailMap } from './components/map/TrailMap';
import { TrailCard } from './components/trails/TrailCard';
import { TrailFilters } from './components/trails/TrailFilters';
import { TrailDetail } from './components/trails/TrailDetail';
import { TopoViewer } from './components/topo/TopoViewer';
import { useTrails } from './hooks/useTrails';
import { useFilteredTrails } from './stores/trailStore';
import type { Trail } from './types';

type View = 'map' | 'list';

export default function App() {
  const [view, setView] = useState<View>('map');
  const [selectedTrail, setSelectedTrail] = useState<Trail | null>(null);
  const [showTopoViewer, setShowTopoViewer] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { isLoading } = useTrails();
  const filteredTrails = useFilteredTrails();

  const handleTrailSelect = useCallback((trail: Trail) => {
    setSelectedTrail(trail);
    setMobileMenuOpen(false);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedTrail(null);
  }, []);

  const handleOpenTopo = useCallback(() => {
    setShowTopoViewer(true);
  }, []);

  return (
    <div className="h-full flex flex-col bg-parchment">
      {/* Header */}
      <header className="bg-gradient-to-r from-forest to-forest-light text-white shadow-lg z-20 relative">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Mountain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Trail Boss</h1>
              <p className="text-xs text-white/70">Oregon Hiking Companion</p>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-4">
            <button
              onClick={() => setView('map')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                view === 'map' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              <Map className="w-4 h-4" />
              Map
            </button>
            <button
              onClick={() => setView('list')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                view === 'list' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              <Compass className="w-4 h-4" />
              Trails
            </button>
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 hover:bg-white/10 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-forest-dark px-4 py-3 space-y-2">
            <button
              onClick={() => { setView('map'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg transition-colors ${
                view === 'map' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              <Map className="w-4 h-4" />
              Map View
            </button>
            <button
              onClick={() => { setView('list'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg transition-colors ${
                view === 'list' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              <Compass className="w-4 h-4" />
              Trail List
            </button>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1 flex overflow-hidden relative">
        {view === 'map' ? (
          <>
            {/* Map view */}
            <div className="flex-1 relative">
              <TrailMap onTrailSelect={handleTrailSelect} />

              {/* Loading indicator */}
              {isLoading && (
                <div className="absolute top-4 right-4 bg-white rounded-lg px-3 py-2 shadow-md flex items-center gap-2 z-10">
                  <div className="w-4 h-4 border-2 border-forest border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm text-gray-600">Loading trails...</span>
                </div>
              )}
            </div>

            {/* Sidebar with filters and trail cards (desktop) */}
            <aside className="hidden lg:block w-96 bg-white shadow-lg overflow-y-auto border-l border-gray-100">
              <div className="p-4 space-y-4">
                <TrailFilters />

                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-500">
                    {filteredTrails.length} Trails
                  </h3>
                  {filteredTrails.slice(0, 20).map((trail) => (
                    <TrailCard
                      key={trail.id}
                      trail={trail}
                      onClick={() => handleTrailSelect(trail)}
                      compact
                    />
                  ))}
                </div>
              </div>
            </aside>
          </>
        ) : (
          // List view
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto p-4 space-y-4">
              <TrailFilters />

              <div className="grid gap-4 md:grid-cols-2">
                {filteredTrails.map((trail) => (
                  <TrailCard
                    key={trail.id}
                    trail={trail}
                    onClick={() => handleTrailSelect(trail)}
                  />
                ))}
              </div>

              {filteredTrails.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Compass className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">No trails found</p>
                  <p className="text-sm">Try adjusting your filters</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Trail detail panel */}
        {selectedTrail && (
          <div className="absolute inset-0 z-30 md:relative md:inset-auto md:w-[450px] md:border-l md:border-gray-100 md:shadow-xl">
            <TrailDetail
              trail={selectedTrail}
              onClose={handleCloseDetail}
              onOpenTopo={handleOpenTopo}
            />
          </div>
        )}
      </main>

      {/* 3D Topo Viewer Modal */}
      {selectedTrail && (
        <TopoViewer
          isOpen={showTopoViewer}
          onClose={() => setShowTopoViewer(false)}
          trail={selectedTrail}
        />
      )}

      {/* Mobile bottom nav */}
      <nav className="md:hidden bg-white border-t border-gray-200 px-4 py-2 flex justify-around safe-area-bottom">
        <button
          onClick={() => setView('map')}
          className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
            view === 'map' ? 'text-forest' : 'text-gray-500'
          }`}
        >
          <Map className="w-5 h-5" />
          <span className="text-xs font-medium">Map</span>
        </button>
        <button
          onClick={() => setView('list')}
          className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
            view === 'list' ? 'text-forest' : 'text-gray-500'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-xs font-medium">Trails</span>
        </button>
      </nav>
    </div>
  );
}
