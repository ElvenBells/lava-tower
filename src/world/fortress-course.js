/* Лестничный маршрут испытания: непрерывные пандусы чередуются по сторонам башни. */
const fortressCourseByFloor = [];
const fortressRampBlocks = [];
const FORTRESS_CORNER_BEVEL = { casemates: 6, aqueduct: 5, foundry: 8, bastions: 9 };
const FORTRESS_ASCENT_HALF_WIDTH = 1; // 12 м: три дорожки по 4 м
const FORTRESS_ASCENT_ROWS = 7;
const FORTRESS_ASCENT_FRONT_ROW = 3;
const FORTRESS_ASCENT_LANDING_ROW = FORTRESS_ASCENT_FRONT_ROW - FORTRESS_ASCENT_ROWS;

function fortressRampLane(floor) {
  return (floor % 2 ? 1 : -1) * 14;
}

function getFortressCourseTileAt(course, x, z) {
  const i = Math.round(x / 4);
  const j = Math.round(z / 4);
  if (Math.abs(i) > GRID_OFFSET || Math.abs(j) > GRID_OFFSET) return;
  const tile = course.surfaces.get(getBlockGridKey(0, i, j));
  if (tile && tile[7] !== 9) return tile;
}

function buildFortressCourseFloor(floor) {
  const y = floor * 14;
  const type = getFortressFloorTypeId(floor);
  const lane = fortressRampLane(floor);
  const previousLane = floor === 1 ? 0 : fortressRampLane(floor - 1);
  const entry = {
    x: previousLane * 4, y,
    z: floor === 1 ? COURTYARD.landing.z : FORTRESS_CENTER_Z + FORTRESS_ASCENT_LANDING_ROW * 4
  };
  const { halfWidth, halfDepth } = FORTRESS_ARENA_SCALES[activeCoopPlayerCount];
  const width = halfWidth / 4;
  const depth = halfDepth / 4;
  const bevel = FORTRESS_CORNER_BEVEL[type];
  const isReserved = (i, j) => {
    const localZ = j - FORTRESS_CENTER_CELL_Z;
    return (Math.abs(i - lane) <= FORTRESS_ASCENT_HALF_WIDTH && localZ >= -6 && localZ <= 5) ||
      (Math.abs(i - previousLane) <= FORTRESS_ASCENT_HALF_WIDTH &&
        (floor === 1 ? localZ >= 3 : localZ >= -6 && localZ <= 5));
  };
  const hasOutline = (i, localZ) =>
    Math.abs(i) <= width && Math.abs(localZ) <= depth &&
    Math.abs(i) + Math.abs(localZ) <= width + depth - bevel &&
    !(floor === 1 && localZ > 10 && Math.abs(i) <= 3); // Пролом над входом из первого двора.
  const active = new Set();
  const landing = new Set();
  for (let i = -width; i <= width; i++) {
    for (let localZ = -depth; localZ <= depth; localZ++) {
      if (!hasOutline(i, localZ)) continue;
      const j = localZ + FORTRESS_CENTER_CELL_Z;
      const key = getBlockGridKey(0, i, j);
      if (floor === 1 && Math.abs(i) <= 1 && j * 4 === entry.z) {
        landing.add(key);
      } else if (floor > 1 && Math.abs(i - previousLane) <= FORTRESS_ASCENT_HALF_WIDTH &&
          Math.abs(localZ) <= FORTRESS_ASCENT_FRONT_ROW) {
        continue;
      }
      if (FORTRESS_CELL_DIRECTIONS.some(([di, dj]) => !hasOutline(i + di, localZ + dj)) &&
          !(floor === 1 && localZ === 10 && Math.abs(i) <= 1)) {
        const x = i * 4;
        const z = j * 4;
        const top = y + ((i + localZ + floor) % 3 === 0 ? 5.8 : 3.4);
        blocks.push([x - 2, x + 2, z - 2, z + 2, y - 2.2, top, floor, 9]);
        continue;
      }
      active.add(key);
    }
  }

  const overrides = buildFortressPrototype(floor, type, active, isReserved);
  const surfaces = new Map();
  for (const key of active) {
    const i = Math.floor(key / GRID_DIM) - GRID_OFFSET;
    const j = key % GRID_DIM - GRID_OFFSET;
    const x = i * 4;
    const z = j * 4;
    if (landing.has(key)) {
      surfaces.set(key, getCourtyardCellAt(x, z).block);
      continue;
    }
    const block = overrides.get(key) || [x - 2, x + 2, z - 2, z + 2, y - 1, y, floor, 0];
    blocks.push(block);
    surfaces.set(key, block);
    if (block[7] === 8) fortressRampBlocks.push(block);
  }
  const flats = [];
  const edges = [];
  const spawnSites = [];
  for (const [key, block] of surfaces) {
    if (block[7] !== 0 || landing.has(key)) continue;
    const i = Math.floor(key / GRID_DIM) - GRID_OFFSET;
    const j = key % GRID_DIM - GRID_OFFSET;
    const onEdge = FORTRESS_CELL_DIRECTIONS.some(([di, dj]) => {
      const b = surfaces.get(fortressLocalKey(i + di, j + dj, GRID_DIM, GRID_OFFSET));
      return !b || b[7] === 9;
    });
    if (((i + j) & 1) === 0 && !isReserved(i, j)) spawnSites.push([i * 4, j * 4, block]);
    if (onEdge) edges.push([i * 4, j * 4, block[5]]);
    else if (!isReserved(i, j)) flats.push([i * 4, j * 4, block[5]]);
  }
  floorLayouts[floor] = type;
  floorEdgeCellsByFloor[floor] = edges;
  floorValidCellsByFloor[floor] = flats;
  fortressCourseByFloor[floor] = {
    type, entry, surfaces, spawnSites, centerX: 0, centerZ: FORTRESS_CENTER_Z, halfWidth, halfDepth,
    nav: buildFortressNavigation(floor, surfaces)
  };
  stairPositionsByFloor[floor] = [];
  if (floor === GRID_FLOORS - 1) return;

  const stairs = stairPositionsByFloor[floor];
  const gateIndices = bossGateBlockIndices[floor] = [];
  const seal = new THREE.Group();
  seal.userData.isMinorSeal = !isBossFloorIndex(floor);
  for (let row = 0; row < FORTRESS_ASCENT_ROWS; row++) {
    const z = FORTRESS_CENTER_Z + (FORTRESS_ASCENT_FRONT_ROW - row) * 4;
    const top = y + 2 * (row + 1);
    for (let dx = -FORTRESS_ASCENT_HALF_WIDTH; dx <= FORTRESS_ASCENT_HALF_WIDTH; dx++) {
      const x = 4 * (lane + dx);
      const step = [x, z, top - 1, blocks.length];
      const slope = [x - 2, x + 2, z - 2, z + 2, top - 2.9, top, floor, 8, 0, 1, 2];
      blocks.push(slope);
      fortressRampBlocks.push(slope);
      if (dx === 0) stairs.push(step);
      if (row < 2) {
        gateIndices.push(blocks.length);
        blocks.push([x - 2, x + 2, z - 2, z + 2, y, y + 14.5, floor, 3]);
      }
      if (row === 0) {
        const frame = createBossGateSealVisual([step], y, seal.userData.isMinorSeal);
        frame.children[0].rotation.y = 0;
        seal.add(frame);
      }
    }
  }
  bossGateSealGroup.add(seal);
  bossGateVisualsByFloor[floor] = seal;
}

function planFortressFloorLoot(seed, floor, playerCount) {
  const course = fortressCourseByFloor[floor];
  const sites = [];
  const kinds = ['relic', 'rune'];
  for (let i = 0; i < playerCount + 2; i++) kinds.push('supply');
  if (playerCount > 1 && floor % 2 === 0 && !isBossFloorIndex(floor)) kinds.push('guild');

  const candidates = floorValidCellsByFloor[floor];
  const salt = 'fortress-loot-' + floor;
  const phase = seededRandom(seed, salt + '-angle', 0) * TWO_PI;
  for (const [index, kind] of kinds.entries()) {
    const angle = phase + (index - 2) / (kinds.length - 2) * TWO_PI;
    const anchorX = kind === 'rune' ? course.entry.x * 0.55 : kind === 'relic' ? course.centerX :
      course.centerX + Math.cos(angle) * course.halfWidth * 0.58;
    const anchorZ = kind === 'rune' ? (course.entry.z + course.centerZ) * 0.5 : kind === 'relic' ? course.centerZ :
      course.centerZ + Math.sin(angle) * course.halfDepth * 0.64;
    let best = null;
    let bestRank = -Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const [x, z, y] = candidates[i];
      if ((x - course.entry.x) ** 2 + (z - course.entry.z) ** 2 < 64 ||
          sites.some((site) => (site.x - x) ** 2 + (site.z - z) ** 2 < 144)) continue;
      const rank = seededRandom(seed, salt, index * candidates.length + i) -
        0.053 * Math.hypot(x - anchorX, z - anchorZ) +
        (kind === 'relic' && y > floor * 14 + 0.8 ? 2 : 0) +
        (kind === 'rune' && y >= floor * 14 ? 1 : 0);
      if (rank > bestRank) {
        bestRank = rank;
        best = { x, y, z, kind };
      }
    }
    if (best) sites.push(best);
  }
  return sites;
}

function addFortressRampMesh() {
  if (!fortressRampBlocks.length) return;
  const indexed = new THREE.BoxGeometry(1, 1, 1);
  const box = indexed.toNonIndexed();
  indexed.dispose();
  const template = box.attributes.position;
  const uv = box.attributes.uv;
  const count = template.count * fortressRampBlocks.length;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const tint = new THREE.Color();
  let cursor = 0;
  for (const block of fortressRampBlocks) {
    const cx = (block[0] + block[1]) * 0.5;
    const cz = (block[2] + block[3]) * 0.5;
    tint.setHex(FORTRESS_FLOOR_TYPES[fortressCourseByFloor[block[6]].type].rampColor);
    for (let i = 0; i < template.count; i++, cursor++) {
      const x = cx + template.getX(i) * (block[1] - block[0]);
      const z = cz + template.getZ(i) * (block[3] - block[2]);
      positions[cursor * 3] = x;
      positions[cursor * 3 + 1] = template.getY(i) > 0 ? getBlockSurfaceY(block, x, z) : block[4];
      positions[cursor * 3 + 2] = z;
      colors[cursor * 3] = tint.r;
      colors[cursor * 3 + 1] = tint.g;
      colors[cursor * 3 + 2] = tint.b;
      uvs[cursor * 2] = uv.getX(i);
      uvs[cursor * 2 + 1] = uv.getY(i);
    }
  }
  box.dispose();
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({
    map: TOWER_FLOOR_TEXTURES.ash.map,
    roughness: 0.92,
    emissive: 0x6c5545,
    emissiveMap: TOWER_FLOOR_TEXTURES.ash.map,
    emissiveIntensity: 0.27,
    vertexColors: true
  });
  const mesh = new THREE.Mesh(geom, material);
  mesh.dispose = () => { geom.dispose(); material.dispose(); };
  towerInstancedGroup.add(mesh);
}
