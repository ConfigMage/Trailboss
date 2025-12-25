import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Download, RotateCw, Move3D } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { generateSTL, downloadSTL, type STLOptions } from '../../lib/stl-generator';
import { fetchElevationGrid } from '../../lib/api/elevation';
import type { Trail } from '../../types';

interface TopoViewerProps {
  isOpen: boolean;
  onClose: () => void;
  trail: Trail;
}

export function TopoViewer({ isOpen, onClose, trail }: TopoViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    mesh: THREE.Mesh | null;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elevationGrid, setElevationGrid] = useState<number[][] | null>(null);

  // Controls state
  const [verticalExaggeration, setVerticalExaggeration] = useState(2);
  const [modelSize, setModelSize] = useState(100);
  const [baseThickness, setBaseThickness] = useState(5);

  // Calculate bounds from trail geometry
  const bounds = useCallback(() => {
    const coords = trail.geometry.coordinates as [number, number][];
    let minLon = Infinity, maxLon = -Infinity;
    let minLat = Infinity, maxLat = -Infinity;

    for (const [lon, lat] of coords) {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }

    // Add padding
    const padding = 0.01; // ~1km
    return {
      west: minLon - padding,
      east: maxLon + padding,
      south: minLat - padding,
      north: maxLat + padding,
    };
  }, [trail]);

  // Fetch elevation data
  useEffect(() => {
    if (!isOpen) return;

    const loadElevation = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const b = bounds();
        const grid = await fetchElevationGrid(b, 30);
        setElevationGrid(grid);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load elevation data');
      } finally {
        setIsLoading(false);
      }
    };

    loadElevation();
  }, [isOpen, bounds]);

  // Initialize Three.js scene
  useEffect(() => {
    if (!containerRef.current || !isOpen) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f3ef);

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, -150, 100);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 50, 100);
    scene.add(directionalLight);

    // Grid helper
    const gridHelper = new THREE.GridHelper(200, 20, 0x888888, 0xcccccc);
    gridHelper.rotation.x = Math.PI / 2;
    gridHelper.position.z = -10;
    scene.add(gridHelper);

    sceneRef.current = { scene, camera, renderer, controls, mesh: null };

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      container.removeChild(renderer.domElement);
      sceneRef.current = null;
    };
  }, [isOpen]);

  // Update mesh when elevation data or settings change
  useEffect(() => {
    if (!sceneRef.current || !elevationGrid) return;

    const { scene } = sceneRef.current;

    // Remove old mesh
    if (sceneRef.current.mesh) {
      scene.remove(sceneRef.current.mesh);
      sceneRef.current.mesh.geometry.dispose();
      (sceneRef.current.mesh.material as THREE.Material).dispose();
    }

    const rows = elevationGrid.length;
    const cols = elevationGrid[0]?.length || 0;

    if (rows < 2 || cols < 2) return;

    // Find elevation range
    let minElev = Infinity, maxElev = -Infinity;
    for (const row of elevationGrid) {
      for (const elev of row) {
        if (elev < minElev) minElev = elev;
        if (elev > maxElev) maxElev = elev;
      }
    }

    const elevRange = maxElev - minElev || 1;

    // Create geometry
    const geometry = new THREE.PlaneGeometry(100, 100, cols - 1, rows - 1);
    const positions = geometry.attributes.position.array as Float32Array;

    // Apply elevation
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const vertexIndex = (i * cols + j) * 3;
        const normalizedElev = (elevationGrid[i][j] - minElev) / elevRange;
        positions[vertexIndex + 2] = normalizedElev * 30 * verticalExaggeration;
      }
    }

    geometry.computeVertexNormals();

    // Create color gradient based on elevation
    const colors = new Float32Array(rows * cols * 3);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const idx = (i * cols + j) * 3;
        const normalizedElev = (elevationGrid[i][j] - minElev) / elevRange;

        // Color gradient: green (low) -> brown (mid) -> white (high)
        if (normalizedElev < 0.5) {
          const t = normalizedElev * 2;
          colors[idx] = 0.18 + t * 0.37;     // R
          colors[idx + 1] = 0.35 - t * 0.1;  // G
          colors[idx + 2] = 0.24 - t * 0.1;  // B
        } else {
          const t = (normalizedElev - 0.5) * 2;
          colors[idx] = 0.55 + t * 0.45;     // R
          colors[idx + 1] = 0.25 + t * 0.75; // G
          colors[idx + 2] = 0.14 + t * 0.86; // B
        }
      }
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Material with vertex colors
    const material = new THREE.MeshPhongMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      flatShading: true,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);

    sceneRef.current.mesh = mesh;
  }, [elevationGrid, verticalExaggeration]);

  // Export STL
  const handleExport = useCallback(() => {
    if (!elevationGrid) return;

    const b = bounds();
    const options: STLOptions = {
      width: b.east - b.west,
      height: b.north - b.south,
      verticalExaggeration,
      baseThickness,
      modelSizeMm: modelSize,
    };

    try {
      const stlData = generateSTL(elevationGrid, options);
      const filename = `${trail.name.replace(/\s+/g, '-').toLowerCase()}-topo.stl`;
      downloadSTL(stlData, filename);
    } catch (err) {
      console.error('Failed to generate STL:', err);
      alert('Failed to generate STL file');
    }
  }, [elevationGrid, bounds, verticalExaggeration, baseThickness, modelSize, trail.name]);

  // Reset view
  const handleResetView = useCallback(() => {
    if (!sceneRef.current) return;
    const { camera, controls } = sceneRef.current;
    camera.position.set(0, -150, 100);
    controls.target.set(0, 0, 0);
    controls.update();
  }, []);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="3D Topo Model" size="xl">
      <div className="flex flex-col h-[70vh]">
        {/* 3D Viewer */}
        <div
          ref={containerRef}
          className="flex-1 bg-parchment relative"
        >
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80">
              <div className="text-center">
                <div className="w-8 h-8 border-4 border-forest border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-sm text-gray-600">Loading elevation data...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80">
              <div className="text-center text-red-600">
                <p className="font-medium">Error loading terrain</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* View controls */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <Button variant="secondary" size="sm" onClick={handleResetView}>
              <RotateCw className="w-4 h-4" />
            </Button>
          </div>

          {/* Instructions */}
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs text-gray-600">
            <div className="flex items-center gap-2">
              <Move3D className="w-4 h-4" />
              <span>Drag to rotate • Scroll to zoom • Right-drag to pan</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="p-4 bg-white border-t border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vertical Exaggeration: {verticalExaggeration}x
              </label>
              <input
                type="range"
                min="0.5"
                max="5"
                step="0.5"
                value={verticalExaggeration}
                onChange={(e) => setVerticalExaggeration(Number(e.target.value))}
                className="w-full accent-forest"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Model Size: {modelSize}mm
              </label>
              <input
                type="range"
                min="50"
                max="200"
                step="10"
                value={modelSize}
                onChange={(e) => setModelSize(Number(e.target.value))}
                className="w-full accent-forest"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Base Thickness: {baseThickness}mm
              </label>
              <input
                type="range"
                min="2"
                max="15"
                step="1"
                value={baseThickness}
                onChange={(e) => setBaseThickness(Number(e.target.value))}
                className="w-full accent-forest"
              />
            </div>
          </div>

          <Button
            className="w-full"
            onClick={handleExport}
            disabled={!elevationGrid || isLoading}
          >
            <Download className="w-4 h-4 mr-2" />
            Download STL for 3D Printing
          </Button>
        </div>
      </div>
    </Modal>
  );
}
