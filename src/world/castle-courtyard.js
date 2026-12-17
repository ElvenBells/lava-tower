/* Авторский первый сектор: двор, западная стена, казармы и внутренняя площадь. */
const COURTYARD = {
  name: 'Внешний двор крепости',
  start: { y: -3, z: 112 },
  extent: 144,
  initialLava: -14,
  lavaRate: 0.12,
  forge: { x: 0, y: 8, z: -4 },
  cache: { x: 52, y: 4, z: 24 },
  landing: { x: 0, y: 14, z: -32 },
  defenseRadius: 22,
  defenseSeconds: 52,
  defenseWaves: [0, 15, 32, 46],
  patrolEntries: [
    [-24, 100], [24, 104], [0, 88], [-56, 108], [60, 104],
    [-84, 88], [-84, 60], [-84, 28], [84, 88], [84, 60], [84, 32],
    [-16, 48], [20, 56], [-36, 36], [32, 40], [52, 32], [-48, 24], [48, 8],
    [-32, 128], [32, 132], [-104, 60], [104, 64], [-96, 0], [96, 4]
  ],
  defenseEntries: [[-32, 0], [32, -8], [-20, 8], [20, 8], [-16, -12], [16, -12]]
};

const COURTYARD_TERRACES = {
  firstX: 12, firstZ: 92, sizeX: 3, sizeZ: 2,
  baseY: COURTYARD.start.y, maxLevel: 2, stepHeight: 1.6
};

const courtyardDecor = new THREE.Group();
scene.add(courtyardDecor);
const courtyardBlockGrid = new Map();
const courtyardFlows = new Map();
const courtyardLabels = [];
let courtyardCells = null;
let courtyardLootSites = [];

function courtyardCellKey(i, j) {
  return i * 65536 + j;
}

function resetCourtyard() {
  courtyardDecor.traverse((obj) => {
    if (obj.isMesh) obj.geometry.dispose();
    if (obj.isSprite) obj.material.map.dispose();
    if (obj.material) obj.material.dispose();
    if (obj.isInstancedMesh) obj.dispose();
  });
  courtyardDecor.clear();
  courtyardDecor.userData.forgeCore = null;
  courtyardBlockGrid.clear();
  courtyardFlows.clear();
  courtyardLabels.length = 0;
  courtyardCells = null;
  courtyardLootSites = [];
}

function isCourtyardLanding(unit) {
  const { y, z } = COURTYARD.landing;
  return unit.lastGroundY >= y - 0.08 && Math.abs(unit.x) < 6 && Math.abs(unit.z - z) < 2;
}

function isOutsideKeep(unit) {
  return !!courtyardCells && (state.maxFloorReached === 0 || unit.lastGroundY < COURTYARD.landing.y - 0.08);
}

function buildCastleCourtyard(seed) {
  courtyardCells = new Map();
  const rubbleByCell = new Map();
  const rubbleWalls = [];
  // Ряды обломков чередуются по сторонам: дороги и выходы между ними остаются широкими.
  for (const [z, pieces] of [
    [136, [[16, 2.7], [20, 3.4], [24, 2.6]]],
    [132, [[-24, 2.6], [-20, 3.5], [-16, 4.2]]],
    [128, [[-24, 2.8]]],
    [64, [[-104, 3.4], [-100, 2.7]]],
    [60, [[-76, 3.1], [-72, 2.7], [104, 3.3], [108, 3.8]]],
    [56, [[-28, 2.3], [-24, 3.7], [-20, 2.8], [108, 4.4]]],
    [52, [[-108, 4.5], [-104, 3.6]]],
    [48, [[16, 2.6], [20, 3.6], [24, 3.1], [28, 2.3]]],
    [44, [[-108, 4.1], [-12, 3.6], [-8, 3.1], [100, 3.1], [104, 3.8], [108, 4.6]]],
    [40, [[-108, 3.6]]],
    [36, [[-108, 7], [12, 3.4], [16, 2.4], [72, 3], [76, 3.4]]],
    [32, [[-76, 3.1], [-72, 3.6], [108, 3.4]]],
    [28, [[-108, 5], [108, 7]]],
    [24, [[108, 3.4]]],
    [16, [[-104, 3.1], [-100, 2.4]]],
    [4, [[-20, 2.4], [-16, 3.1], [-12, 2.5], [16, 2.8], [20, 3.6]]],
    [-8, [[-20, 3], [-16, 2.4], [12, 2.6], [16, 3.1]]]
  ]) {
    for (const [x, height] of pieces) rubbleByCell.set(courtyardCellKey(x / 4, z / 4), height);
  }
  const wall = (x, z, bottom, top) => {
    const block = [x - 2, x + 2, z - 2, z + 2, bottom, top, 0, 9];
    blocks.push(block);
    return block;
  };
  const add = (x, z, y, rise = 0, downX = 0, downZ = 1, floor = 0, bottom = y - rise - 0.85) => {
    const key = courtyardCellKey(x / 4, z / 4);
    const rubbleHeight = rubbleByCell.get(key);
    if (rubbleHeight !== undefined) {
      rubbleWalls.push(wall(x, z, bottom, y + rubbleHeight));
      return;
    }
    const block = [x - 2, x + 2, z - 2, z + 2, bottom, y, floor, rise ? 8 : 0];
    if (rise) block.push(downX, downZ, rise);
    courtyardCells.set(key, { key, x, z, block, links: [] });
    blocks.push(block);
  };
  const strip = (minX, maxX, z, y, rise = 0) => {
    for (let x = minX; x <= maxX; x += 4) add(x, z, y, rise);
  };

  for (let z = 24; z <= 64; z += 4) {
    const edge = z >= 56 ? 56 : 36;
    for (let x = -edge; x <= edge; x += 4) {
      if ((z <= 32 && Math.abs(x) <= 4) || (z === 24 && x >= 32)) continue;
      add(x, z, 0);
    }
  }
  // Плоское предместье за аркой и непрерывный центральный подъём.
  const archPosts = [-24, -20, -12, 12, 20, 24];
  const rearWidths = [64, 36, 36, 44, 44, 36, 28];
  for (let z = 68; z <= 140; z += 4) {
    const edge = z <= 112 ? 52 : rearWidths[(z - 116) / 4];
    const y = Math.max(-3, Math.min(0, (72 - z) * 0.1875));
    for (let x = -edge; x <= edge; x += 4) {
      if (isTerracePatchCell(COURTYARD_TERRACES, x, z) || (z === 124 && archPosts.includes(x))) continue;
      if (z === 84 && x >= -44 && x <= -32) {
        add(x, z, -2, 1);
      } else if (z === 80 && x >= -44 && x <= -32) {
        add(x, z, -1, 1);
      } else if (z === 76 && x >= -44 && x <= -32) {
        add(x, z, 0, 1);
      } else if (z === 72 && x >= -44 && x <= -32) {
        add(x, z, 0);
      } else {
        add(x, z, y, z >= 72 && z <= 84 ? 0.75 : 0);
      }
    }
  }
  growTerracePatch(seed, { ...COURTYARD_TERRACES, side: -1, riseChance: 0.78 }, add);
  growTerracePatch(seed, { ...COURTYARD_TERRACES, side: 1, riseChance: 0.48 }, add);
  for (const x of archPosts) wall(x, 124, -5, Math.abs(x) === 12 ? 10 : 4);
  for (const x of [-8, -4, 0, 4, 8]) wall(x, 124, 6, 9.5);

  // Западный гребень: выходы к стене и в средний двор, за ними дозорная площадка.
  for (let z = 112; z >= 100; z -= 4) strip(-104, -56, z, -3);
  for (let z = 96; z >= 56; z -= 4) strip(z <= 84 ? -108 : -104, -72, z, -3 + (100 - z) / 4, 1);
  for (let z = 52; z >= 12; z -= 4) strip(z >= 28 ? -108 : -104, -72, z, 8);
  strip(-104, -88, 8, 9, 1);
  strip(-104, -88, 4, 10, 1);
  for (const z of [0, -4]) strip(-104, -88, z, 10);
  for (const z of [12, 16]) strip(-68, -60, z, 8);
  for (const z of [40, 44]) {
    for (let x = -68; x <= -60; x += 4) add(x, z, 8 - (x + 68) / 2, 2, 1, 0);
  }

  // Восточная гряда: полка +4 м, спуск в казармы и высокий внешний карман.
  for (let z = 112; z >= 100; z -= 4) strip(56, 104, z, -3);
  for (let z = 96; z >= 72; z -= 4) strip(72, z <= 84 ? 108 : 104, z, -3 + (100 - z) / 4, 1);
  for (let z = 68; z >= 60; z -= 4) strip(72, 108, z, 4);
  for (const z of [68, 72]) {
    for (let x = 56; x <= 68; x += 4) add(x, z, (x - 52) / 4, 1, -1, 0);
  }
  for (let z = 56; z >= 36; z -= 4) strip(72, 108, z, 4 + (60 - z) / 4, 1);
  for (let z = 32; z >= 24; z -= 4) strip(72, 108, z, 10);
  strip(76, 104, 20, 10);
  strip(88, 104, 16, 10);
  strip(88, 104, 12, 11, 1);
  strip(88, 104, 8, 12, 1);
  strip(88, 104, 4, 12);
  for (const z of [24, 28]) {
    for (let x = 60; x <= 68; x += 4) add(x, z, 6 + (x - 60) / 2, 2, -1, 0);
  }

  // Западная стена: широкий подъём до +8 м и парапет с проломами.
  for (let z = 52; z >= 20; z -= 4) {
    const y = (52 - z) / 4;
    strip(-56, -40, z, y, z === 52 ? 0 : 1);
    if (z !== 32 && z !== 36 && z !== 40 && z !== 44) {
      wall(-60, z, -2, y + (z % 12 === 0 ? 7 : 3.6));
    }
  }
  for (let z = 16; z >= -12; z -= 4) {
    strip(-56, -44, z, 8);
    if (z === 8 || z <= -8) wall(-60, z, -2, z === -12 ? 16 : 12);
  }
  for (const z of [-4, 0, 4, 8]) strip(-40, -28, z, 8);

  // Казармы: подъём со двора через пролом или по длинной восточной дороге.
  for (let z = 52; z >= 28; z -= 4) {
    const y = (52 - z) / 6;
    strip(40, 56, z, y, z === 52 ? 0 : 2 / 3);
    if (z !== 36 && z !== 28) wall(60, z, -2, y + 4);
  }
  strip(24, 28, 20, 0);
  for (const z of [20, 24]) {
    add(32, z, 2, 2, -1, 0);
    add(36, z, 4, 2, -1, 0);
    for (let x = 40; x <= 56; x += 4) {
      if (z === 20 && x === 48) wall(x, z, 0, 10);
      else add(x, z, 4);
    }
    if (z === 20) wall(60, z, -2, 12);
  }
  for (let z = 16; z >= 0; z -= 4) {
    const y = 4 + (20 - z) / 5;
    strip(44, 56, z, y, 0.8);
    if (z !== 8) wall(60, z, -2, y + (z === 16 ? 7 : 4));
  }
  for (const z of [-4, -8]) strip(28, 56, z, 8);
  for (const z of [4, 8, 12]) wall(40, z, 0, z === 8 ? 13 : 10);

  // Внутренняя площадь и пролом: центральный мост короче, но требует прыжка.
  for (let z = 8; z >= -12; z -= 4) strip(-24, 24, z, 8);
  for (let z = 32; z >= 16; z -= 4) strip(-4, 4, z, (36 - z) * 0.36, 1.44);
  // Башни над проломом. Под аркой хватает высоты для прыжка с моста.
  for (const x of [-24, -20, -16, -12, -8, 8, 12, 16, 20, 24]) {
    const top = Math.abs(x) === 8 ? 17 : Math.abs(x) === 20 ? 15.5 : 12.2;
    wall(x, 12, 0, top);
  }
  for (const x of [-4, 0, 4]) wall(x, 12, 12, x === 0 ? 15.6 : 15);
  for (const z of [-12, -16]) {
    for (const x of [-28, -24, 24, 28]) {
      if (z === -12 && Math.abs(x) === 24) continue;
      wall(x, z, 2, 17 - (Math.abs(x) % 5));
    }
  }
  for (const x of [-20, -16, -12, 12, 16, 20]) wall(x, -16, 3, x % 8 === 0 ? 14 : 12);

  const stairs = [];
  const gateFrames = [];
  const previousStairs = [];
  const gateIndices = bossGateBlockIndices[0] = [];
  for (let row = 0; row < 4; row++) {
    const z = -16 - row * 4;
    const y = 8 + (row + 1) * 1.5;
    for (const x of [-4, 0, 4]) {
      const step = [x, z, y - 0.75, blocks.length];
      if (x === 0) stairs.push(step);
      if (row === 0) gateFrames.push(step);
      previousStairs.push([x, z, 0]);
      add(x, z, y, 1.5);
      if (row < 2) {
        gateIndices.push(blocks.length);
        blocks.push([x - 2, x + 2, z - 2, z + 2, 7.8, 17, 0, 3]);
      }
    }
  }
  for (const x of [-4, 0, 4]) add(x, COURTYARD.landing.z, COURTYARD.landing.y, 0, 0, 1, 1);
  stairPositionsByFloor[0] = stairs;
  // Отдельная рама на каждом пролёте первого ряда, поперёк северного пандуса.
  const gate = new THREE.Group();
  for (const step of gateFrames) {
    const seal = createBossGateSealVisual([step], 0, true);
    seal.children[0].rotation.y = 0;
    gate.add(seal);
  }
  gate.userData.isMinorSeal = true;
  bossGateSealGroup.add(gate);
  bossGateVisualsByFloor[0] = gate;

  for (const cell of courtyardCells.values()) {
    for (const offset of [-65536, -1, 1, 65536]) {
      const next = courtyardCells.get(cell.key + offset);
      if (!next) continue;
      const x = (cell.x + next.x) / 2;
      const z = (cell.z + next.z) / 2;
      if (Math.abs(getBlockSurfaceY(cell.block, x, z) - getBlockSurfaceY(next.block, x, z)) <= 0.85) {
        cell.links.push(next);
      }
    }
  }
  floorEdgeCellsByFloor[0] = [];
  floorValidCellsByFloor[0] = [];
  courtyardLootSites = planCourtyardLoot(seed);
  addCourtyardLandmarks();
  addCourtyardDressing(seed, courtyardLootSites, rubbleWalls);
  return previousStairs;
}

function getCourtyardCellAt(x, z) {
  return courtyardCells.get(courtyardCellKey(Math.round(x / 4), Math.round(z / 4)));
}

function getCourtyardFlowTarget(x, z) {
  const cell = getCourtyardCellAt(x, z);
  if (cell) return cell;
  let nearest;
  let best = Infinity;
  for (const candidate of courtyardCells.values()) {
    const distSq = (x - candidate.x) ** 2 + (z - candidate.z) ** 2;
    if (distSq < best) {
      best = distSq;
      nearest = candidate;
    }
  }
  return nearest;
}

function getCourtyardWaypoint(actor, targetX, targetZ, dest) {
  const cell = getCourtyardCellAt(actor.x, actor.z);
  if (!cell) return getCourtyardFlowTarget(actor.x, actor.z);
  if (cell === dest) return getCourtyardCellAt(targetX, targetZ) === cell ? null : cell;
  let flow = courtyardFlows.get(dest.key);
  if (!flow) {
    flow = new Map([[dest.key, dest]]);
    const queue = [dest];
    for (let i = 0; i < queue.length; i++) {
      for (const next of queue[i].links) {
        if (flow.has(next.key)) continue;
        flow.set(next.key, queue[i]);
        queue.push(next);
      }
    }
    if (courtyardFlows.size >= 8) courtyardFlows.delete(courtyardFlows.keys().next().value);
    courtyardFlows.set(dest.key, flow);
  }
  return flow.get(cell.key) || cell;
}

function addCourtyardMeshes() {
  const flat = [];
  const ramps = [];
  for (const b of blocks) {
    if (b[6] !== 0 || b[7] === 3) continue;
    (b[7] === 8 ? ramps : flat).push(b);
  }
  const material = new THREE.MeshStandardMaterial({
    map: TOWER_FLOOR_TEXTURES.ash.map,
    roughness: 0.92,
    emissive: 0xb48c75,
    emissiveMap: TOWER_FLOOR_TEXTURES.ash.map,
    emissiveIntensity: 0.21
  });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const stones = new THREE.InstancedMesh(box, material, flat.length);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  flat.forEach((b, index) => {
    const x = (b[0] + b[1]) / 2;
    const z = (b[2] + b[3]) / 2;
    const wall = b[7] === 9;
    const roof = wall && b[4] >= 7 && b[2] > 60;
    dummy.position.set(x, (b[4] + b[5]) / 2, z);
    dummy.scale.set(b[1] - b[0] - (roof ? 0 : 0.025), b[5] - b[4], b[3] - b[2] - 0.025);
    dummy.updateMatrix();
    stones.setMatrixAt(index, dummy.matrix);
    tint.setHex(wall ? courtyardMasonryColor(x, z) : x < -64 ? 0x8a989b : x > 64 ? 0xb98c69 :
      z >= 68 && b[5] < -1 ? 0x746c67 : b[5] >= 7.9 ? 0xab998c : x > 35 ? 0xbda182 : 0x847f81);
    stones.setColorAt(index, tint.offsetHSL(0, 0, ((x * 13 + z * 7) & 15) * 0.004 - 0.025));
  });
  stones.frustumCulled = false;
  courtyardDecor.add(stones);

  const template = box.toNonIndexed();
  const src = template.attributes.position;
  const positions = [];
  const uvs = [];
  const colors = [];
  for (const b of ramps) {
    const cx = (b[0] + b[1]) / 2;
    const cz = (b[2] + b[3]) / 2;
    tint.setHex(cz < -12 ? 0x88b9ab : cx < -64 ? 0x91a5ac : cx < -35 ? 0x9c9d99 :
      cx > 64 ? 0xb98c69 : cx > 28 ? 0xc0a587 : 0xb88666);
    for (let i = 0; i < src.count; i++) {
      const x = cx + src.getX(i) * (b[1] - b[0]);
      const z = cz + src.getZ(i) * (b[3] - b[2]);
      positions.push(x, src.getY(i) > 0 ? getBlockSurfaceY(b, x, z) : b[4], z);
      uvs.push(template.attributes.uv.getX(i), template.attributes.uv.getY(i));
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  template.dispose();
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  const rampMaterial = material.clone();
  rampMaterial.vertexColors = true;
  courtyardDecor.add(new THREE.Mesh(geom, rampMaterial));
}

function courtyardLabel(text, color, x, y, z, width) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(24,15,12,0.92)';
  ctx.fillRect(0, 5, 512, 86);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 8, 506, 80);
  ctx.fillStyle = color;
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 49, 480);
  const mat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false });
  const sign = new THREE.Sprite(mat);
  sign.position.set(x, y, z);
  sign.scale.set(width, width * 96 / 512, 1);
  courtyardDecor.add(sign);
  courtyardLabels.push(sign);
}

function updateCourtyardLabels(player) {
  for (const label of courtyardLabels) {
    const { x, z } = label.position;
    const distSq = (player.x - x) ** 2 + (player.z - z) ** 2;
    label.visible = distSq > 81;
    if (label.visible) label.material.opacity = Math.min(1, (distSq - 81) / 88);
  }
}

function addCourtyardLandmarks() {
  const { forge, cache } = COURTYARD;
  courtyardLabel('← БАЗАЛЬТОВЫЙ ГРЕБЕНЬ', '#82efdd', -17, 0.5, 95, 12);
  courtyardLabel('↑ ДВОР КРЕПОСТИ', '#ffc18b', 0, 1.5, 91, 12);
  courtyardLabel('ШАХТНЫЕ ТЕРРАСЫ →', '#ffdb8a', 17, 0.5, 95, 12);
  courtyardLabel('↓ СКАТ К ЗАПАДНОЙ СТЕНЕ', '#82efdd', -78, 11, 44, 12);
  courtyardLabel('↑ СПУСК В КАЗАРМЫ', '#ffdb8a', 80, 13, 28, 11);
  courtyardLabel('← ЗАПАДНАЯ СТЕНА', '#82efdd', -16, 2.6, 48, 10);
  courtyardLabel('↑ ПРОЛОМ · ПРЫЖОК', '#ffc18b', 0, 4.7, 27, 10);
  courtyardLabel('КАЗАРМЫ →', '#ffdb8a', 16, 2.8, 54, 10);
  courtyardLabel('КАЗАРМЫ · РЕЛИКВИЯ', '#ffdb8a', cache.x, 8.2, cache.z, 10.5);
  courtyardLabel('↑ К ГОРНУ', '#82efdd', 48, 10, 4, 7.5);
  courtyardLabel('ГОРН', '#ffbd7e', forge.x, 12.5, forge.z + 1, 6);
  courtyardLabel('↑ ЦИТАДЕЛЬ', '#82efdd', 0, 11.7, -11, 8);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.9, 0.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x745146, metalness: 0.4, roughness: 0.7 }));
  base.position.set(forge.x, forge.y + 0.4, forge.z);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.6, 2.4, 8, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x9a6859, metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide }));
  chimney.position.set(forge.x, forge.y + 1.9, forge.z);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.86), new THREE.MeshBasicMaterial({ color: 0xffa04d }));
  core.position.set(forge.x, forge.y + 3.5, forge.z);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.95, 3.15, 40),
    new THREE.MeshBasicMaterial({ color: 0xffad59, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(forge.x, forge.y + 0.07, forge.z);
  courtyardDecor.add(base, chimney, core, ring);
  courtyardDecor.userData.forgeCore = core;

  const torches = [
    [-8, 10, 14.2], [8, 10, 14.2], [-20, 8.7, 14.2], [20, 8.7, 14.2],
    [-56, 7, 29], [-56, 10, 14], [55, 6, 28], [50, 7, 20], [-4, 10.2, -14], [4, 10.2, -14],
    [-105.78, 11, 44], [-105.78, 11, 28], [105.78, 13, 28], [105.78, 8, 56], [-12, 3, 122], [12, 3, 122],
    [-24, 2.4, 58.22], [24, 2.1, 50.22], [-16, 0, 134.22], [20, -0.6, 133.78]
  ];
  const embers = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.55),
    new THREE.MeshBasicMaterial({ color: 0xffb74b }),
    torches.length
  );
  const mat = new THREE.Matrix4();
  for (let i = 0; i < torches.length; i++) {
    mat.makeScale(0.65, 1.5, 0.65).setPosition(...torches[i]);
    embers.setMatrixAt(i, mat);
  }
  embers.frustumCulled = false;
  courtyardDecor.add(embers);

  const points = [];
  const colors = [];
  const tint = new THREE.Color();
  const routes = [
    [-84, [104, 92, 80, 68, 56, 44, 28, 16], 0x55cbbb],
    [-96, [16, 8, 4], 0x81a9a7],
    [-48, [48, 40, 32, 24, 16, 8], 0x55cbbb],
    [0, [136, 128, 120, 104, 92, 80, 68, 32, 24, 16, 8], 0xf9914f],
    [84, [104, 92, 80, 68, 56, 44, 32], 0xeac361],
    [96, [20, 12, 8], 0xbca47a],
    [52, [48, 40, 32, 20, 12, 4, -4], 0xeac361]
  ];
  for (const [x, rows, color] of routes) {
    tint.setHex(color);
    for (const z of rows) {
      const { block } = getCourtyardCellAt(x, z);
      for (const [dx, dz] of [[-0.74, 0.48], [0, -0.69], [0.74, 0.48]]) {
        points.push(x + dx, getBlockSurfaceY(block, x + dx, z + dz) + 0.075, z + dz);
        colors.push(tint.r, tint.g, tint.b);
      }
    }
  }
  const path = new THREE.BufferGeometry();
  path.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  path.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  courtyardDecor.add(new THREE.Mesh(path, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
}

function setCourtyardForgeColor(color) {
  courtyardDecor.userData.forgeCore.material.color.setHex(color);
}
