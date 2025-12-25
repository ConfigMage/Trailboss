import * as THREE from 'three';

export interface STLOptions {
  width: number;
  height: number;
  verticalExaggeration: number;
  baseThickness: number;
  modelSizeMm: number;
}

// Convert elevation grid to STL binary data
export function generateSTL(
  elevationGrid: number[][],
  options: STLOptions
): ArrayBuffer {
  const { width, height, verticalExaggeration, baseThickness, modelSizeMm } = options;

  const rows = elevationGrid.length;
  const cols = elevationGrid[0]?.length || 0;

  if (rows < 2 || cols < 2) {
    throw new Error('Elevation grid must be at least 2x2');
  }

  // Find min/max elevation for normalization
  let minElev = Infinity;
  let maxElev = -Infinity;
  for (const row of elevationGrid) {
    for (const elev of row) {
      if (elev < minElev) minElev = elev;
      if (elev > maxElev) maxElev = elev;
    }
  }

  const elevRange = maxElev - minElev || 1;

  // Calculate scale factor for elevation
  const scaleZ = (modelSizeMm / 10) * verticalExaggeration / elevRange;

  // Create geometry
  const geometry = new THREE.PlaneGeometry(
    modelSizeMm,
    modelSizeMm * (height / width),
    cols - 1,
    rows - 1
  );

  // Apply elevation to vertices
  const positions = geometry.attributes.position.array as Float32Array;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const vertexIndex = (i * cols + j) * 3;
      const elevation = (elevationGrid[i][j] - minElev) * scaleZ;
      positions[vertexIndex + 2] = elevation;
    }
  }

  geometry.computeVertexNormals();

  // Base thickness for 3D printing
  const baseZ = -baseThickness;

  // Convert to triangles for STL
  const topTriangles = getTrianglesFromGeometry(geometry);
  const bottomTriangles = createBottomFace(elevationGrid, modelSizeMm, modelSizeMm * (height / width), baseZ, cols, rows);
  const wallTriangles = createWalls(positions, cols, rows, baseZ);

  const allTriangles = [...topTriangles, ...bottomTriangles, ...wallTriangles];

  // Generate STL binary
  return createSTLBinary(allTriangles);
}

interface Triangle {
  vertices: [THREE.Vector3, THREE.Vector3, THREE.Vector3];
  normal: THREE.Vector3;
}

function getTrianglesFromGeometry(geometry: THREE.PlaneGeometry): Triangle[] {
  const triangles: Triangle[] = [];
  const positions = geometry.attributes.position.array as Float32Array;
  const indices = geometry.index?.array;

  if (!indices) return triangles;

  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 3;
    const i1 = indices[i + 1] * 3;
    const i2 = indices[i + 2] * 3;

    const v0 = new THREE.Vector3(positions[i0], positions[i0 + 1], positions[i0 + 2]);
    const v1 = new THREE.Vector3(positions[i1], positions[i1 + 1], positions[i1 + 2]);
    const v2 = new THREE.Vector3(positions[i2], positions[i2 + 1], positions[i2 + 2]);

    const normal = new THREE.Vector3()
      .crossVectors(
        new THREE.Vector3().subVectors(v1, v0),
        new THREE.Vector3().subVectors(v2, v0)
      )
      .normalize();

    triangles.push({ vertices: [v0, v1, v2], normal });
  }

  return triangles;
}

function createBottomFace(
  _grid: number[][],
  width: number,
  height: number,
  z: number,
  cols: number,
  rows: number
): Triangle[] {
  const triangles: Triangle[] = [];
  const stepX = width / (cols - 1);
  const stepY = height / (rows - 1);
  const startX = -width / 2;
  const startY = -height / 2;

  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const x0 = startX + j * stepX;
      const y0 = startY + i * stepY;
      const x1 = startX + (j + 1) * stepX;
      const y1 = startY + (i + 1) * stepY;

      const v0 = new THREE.Vector3(x0, y0, z);
      const v1 = new THREE.Vector3(x1, y0, z);
      const v2 = new THREE.Vector3(x1, y1, z);
      const v3 = new THREE.Vector3(x0, y1, z);

      const normal = new THREE.Vector3(0, 0, -1);

      triangles.push({ vertices: [v0, v2, v1], normal });
      triangles.push({ vertices: [v0, v3, v2], normal });
    }
  }

  return triangles;
}

function createWalls(
  positions: Float32Array,
  cols: number,
  rows: number,
  baseZ: number
): Triangle[] {
  const triangles: Triangle[] = [];

  // Helper to get vertex position
  const getPos = (i: number, j: number): THREE.Vector3 => {
    const idx = (i * cols + j) * 3;
    return new THREE.Vector3(positions[idx], positions[idx + 1], positions[idx + 2]);
  };

  // Front wall (i = 0)
  for (let j = 0; j < cols - 1; j++) {
    const topLeft = getPos(0, j);
    const topRight = getPos(0, j + 1);
    const bottomLeft = new THREE.Vector3(topLeft.x, topLeft.y, baseZ);
    const bottomRight = new THREE.Vector3(topRight.x, topRight.y, baseZ);
    const normal = new THREE.Vector3(0, -1, 0);

    triangles.push({ vertices: [topLeft, bottomLeft, topRight], normal });
    triangles.push({ vertices: [topRight, bottomLeft, bottomRight], normal });
  }

  // Back wall (i = rows - 1)
  for (let j = 0; j < cols - 1; j++) {
    const topLeft = getPos(rows - 1, j);
    const topRight = getPos(rows - 1, j + 1);
    const bottomLeft = new THREE.Vector3(topLeft.x, topLeft.y, baseZ);
    const bottomRight = new THREE.Vector3(topRight.x, topRight.y, baseZ);
    const normal = new THREE.Vector3(0, 1, 0);

    triangles.push({ vertices: [topRight, bottomRight, topLeft], normal });
    triangles.push({ vertices: [topLeft, bottomRight, bottomLeft], normal });
  }

  // Left wall (j = 0)
  for (let i = 0; i < rows - 1; i++) {
    const topFront = getPos(i, 0);
    const topBack = getPos(i + 1, 0);
    const bottomFront = new THREE.Vector3(topFront.x, topFront.y, baseZ);
    const bottomBack = new THREE.Vector3(topBack.x, topBack.y, baseZ);
    const normal = new THREE.Vector3(-1, 0, 0);

    triangles.push({ vertices: [topBack, bottomBack, topFront], normal });
    triangles.push({ vertices: [topFront, bottomBack, bottomFront], normal });
  }

  // Right wall (j = cols - 1)
  for (let i = 0; i < rows - 1; i++) {
    const topFront = getPos(i, cols - 1);
    const topBack = getPos(i + 1, cols - 1);
    const bottomFront = new THREE.Vector3(topFront.x, topFront.y, baseZ);
    const bottomBack = new THREE.Vector3(topBack.x, topBack.y, baseZ);
    const normal = new THREE.Vector3(1, 0, 0);

    triangles.push({ vertices: [topFront, bottomFront, topBack], normal });
    triangles.push({ vertices: [topBack, bottomFront, bottomBack], normal });
  }

  return triangles;
}

function createSTLBinary(triangles: Triangle[]): ArrayBuffer {
  const numTriangles = triangles.length;
  const bufferSize = 84 + numTriangles * 50; // Header + triangles
  const buffer = new ArrayBuffer(bufferSize);
  const view = new DataView(buffer);

  // Write header (80 bytes)
  const header = 'Trail Boss 3D Topo Model';
  for (let i = 0; i < 80; i++) {
    view.setUint8(i, i < header.length ? header.charCodeAt(i) : 0);
  }

  // Write number of triangles
  view.setUint32(80, numTriangles, true);

  // Write triangles
  let offset = 84;
  for (const tri of triangles) {
    // Normal
    view.setFloat32(offset, tri.normal.x, true); offset += 4;
    view.setFloat32(offset, tri.normal.y, true); offset += 4;
    view.setFloat32(offset, tri.normal.z, true); offset += 4;

    // Vertices
    for (const v of tri.vertices) {
      view.setFloat32(offset, v.x, true); offset += 4;
      view.setFloat32(offset, v.y, true); offset += 4;
      view.setFloat32(offset, v.z, true); offset += 4;
    }

    // Attribute byte count
    view.setUint16(offset, 0, true); offset += 2;
  }

  return buffer;
}

export function downloadSTL(stlData: ArrayBuffer, filename: string = 'trail-topo.stl') {
  const blob = new Blob([stlData], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
