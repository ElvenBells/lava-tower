/* Авторские контуры верхних этажей крепости. Координаты планов — в клетках по 4 м. */
const FORTRESS_FLOOR_TYPES = {
  casemates: {
    name: 'Казематы',
    description: 'Разорванные ряды разрушенных стен оставляют широкие проходы между укрытиями и вдоль краёв.',
    floorColor: 0xad8878,
    rampColor: 0xbd9b8a,
    wallColor: 0x8b5e50
  },
  aqueduct: {
    name: 'Акведук',
    description: 'Два широких моста проходят над нижним руслом, с пандусами на обоих концах.',
    floorColor: 0x869e95,
    rampColor: 0xa6b8a9,
    wallColor: 0x667d76
  },
  foundry: {
    name: 'Террасы литейной',
    description: 'К двум ступеням центральной литейной ведут пандусы с разных сторон; рядом стоят отдельные площадки.',
    floorColor: 0xb48762,
    rampColor: 0xd2a478,
    wallColor: 0x8c634c
  },
  bastions: {
    name: 'Бастионы',
    description: 'Четыре поднятые площадки с двумя пандусами каждая разделены широкими нижними проходами.',
    floorColor: 0x8993aa,
    rampColor: 0xa5aec4,
    wallColor: 0x656f87
  }
};

function getFortressFloorTypeId(floor) {
  if (!Number.isInteger(floor) || floor < 1 || floor > 11) return null;
  if (floor <= 3) return 'casemates';
  if (floor <= 6) return 'aqueduct';
  if (floor <= 9) return 'foundry';
  return 'bastions';
}

// A plan groups inseparable cells into motifs. The cells just beyond each ramp
// are part of its footprint too, but remain at the default height.
const FORTRESS_PROTOTYPE_PLANS = (() => {
  const motif = () => ({ cells: [], approaches: [] });
  const tile = (m, i, j, y, tag = 0, depth = 1) => m.cells.push([i, j, y, tag, 0, 0, 0, depth]);
  const rect = (m, x0, x1, z0, z1, y, tag = 0) => {
    for (let i = x0; i <= x1; i++) {
      for (let j = z0; j <= z1; j++) tile(m, i, j, y, tag);
    }
  };
  const ramp = (m, i, j, top, rise, dx, dz, width = 1) => {
    for (let w = 0; w < width; w++) {
      const x = i + w * Math.abs(dz);
      const z = j + w * Math.abs(dx);
      m.cells.push([x, z, top, 8, dx, dz, rise]);
      if (top === rise) m.approaches.push([x + dx, z + dz]);
      else if (top === 0) m.approaches.push([x - dx, z - dz]);
    }
  };

  // Four broken rows with a staggered middle aisle and room around both ends.
  const casemates = [];
  for (const [x0, x1, z, cheekX, cheekZ] of [
    [-12, -4, -10, -12, -11], [3, 11, -10, 10, -11],
    [-9, -4, -4, -5, -5], [3, 9, -4, 7, -3],
    [-8, -3, 4, -8, 3], [4, 9, 4, 4, 5],
    [-10, -3, 10, -4, 11], [4, 12, 10, 11, 11]
  ]) {
    const m = motif();
    rect(m, x0, x1, z, z, 3.6, 9);
    rect(m, cheekX, cheekX + 1, cheekZ, cheekZ, 2.8, 9);
    casemates.push(m);
  }

  // Level bypasses separate the lowered channel from both bridge decks.
  const westBridge = motif();
  const eastBridge = motif();
  const channel = motif();
  const bridgeY = 1.8;
  rect(westBridge, -8, -6, -7, 7, bridgeY);
  rect(westBridge, -9, -5, -9, -8, bridgeY);
  rect(westBridge, -9, -5, 8, 9, bridgeY);
  ramp(westBridge, -8, -10, bridgeY, bridgeY, 0, -1, 3);
  ramp(westBridge, -8, 10, bridgeY, bridgeY, 0, 1, 3);
  rect(eastBridge, 6, 9, -7, 6, bridgeY);
  rect(eastBridge, 4, 9, -10, -8, bridgeY);
  rect(eastBridge, 4, 9, 7, 8, bridgeY);
  ramp(eastBridge, 6, -11, bridgeY, bridgeY, 0, -1, 2);
  ramp(eastBridge, 5, 9, bridgeY, bridgeY, 0, 1, 2);
  const channelDepth = 1.4;
  rect(channel, -2, 2, -7, 6, -channelDepth);
  // Thicken the level banks so the channel walls meet the bed.
  const bankDepth = channelDepth + 0.9;
  for (let j = -7; j <= 6; j++) {
    tile(channel, -3, j, 0, 0, bankDepth);
    tile(channel, 3, j, 0, 0, bankDepth);
  }
  for (const j of [-8, 7]) {
    for (const i of [-2, 1, 2]) tile(channel, i, j, 0, 0, bankDepth);
    ramp(channel, -1, j, 0, channelDepth, 0, -Math.sign(j), 2);
  }

  // Keep the ground approaches open up to the central upper deck.
  const terraces = motif();
  const tier = 1.8;
  for (let i = -9; i <= 9; i++) {
    for (let j = -5; j <= 5; j++) {
      const x = Math.abs(i);
      const z = Math.abs(j);
      if (x < 3 && z > 1) continue;
      if (x === 7 && j >= -1 && j <= 0) {
        ramp(terraces, i, j, 2 * tier, tier, Math.sign(i), 0);
      } else if ((x === 5 || x === 6) && z === 4 && i * j < 0) {
        ramp(terraces, i, j, 2 * tier, tier, 0, Math.sign(j));
      } else {
        const upper = x <= 6 && (z <= 1 || (x >= 3 && z <= 3));
        tile(terraces, i, j, upper ? 2 * tier : tier);
      }
    }
  }
  for (const z of [-6, 6]) {
    ramp(terraces, -7, z, tier, tier, 0, Math.sign(z), 3);
    ramp(terraces, 5, z, tier, tier, 0, Math.sign(z), 3);
  }
  const northPad = motif();
  const southPad = motif();
  rect(northPad, -9, -5, -11, -10, tier);
  ramp(northPad, -4, -11, tier, tier, 1, 0, 2);
  rect(southPad, 5, 10, 10, 11, tier);
  ramp(southPad, 4, 10, tier, tier, -1, 0, 2);

  const bastions = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const m = motif();
      const outerX = sx < 0 ? 9 : 11;
      const innerZ = sx < 0 ? 6 : 7;
      const outerZ = sz < 0 ? 10 : 11;
      const y = 2.4;
      rect(m, sx < 0 ? -outerX : 5, sx < 0 ? -5 : outerX,
        sz < 0 ? -outerZ : innerZ, sz < 0 ? -innerZ : outerZ, y);
      ramp(m, sx * 4, sz < 0 ? -innerZ - 2 : innerZ + 1, y, y, -sx, 0, 2);
      ramp(m, sx < 0 ? -7 : 6, sz * (innerZ - 1), y, y, 0, -sz, 2);
      bastions.push(m);
    }
  }
  return { casemates, aqueduct: [westBridge, eastBridge, channel], foundry: [terraces, northPad, southPad], bastions };
})();

const FORTRESS_CELL_DIRECTIONS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const FORTRESS_NAV_FLOW_LIMIT = 8;

function fortressLocalKey(i, j, dim, offset) {
  if (Math.abs(i) > offset || Math.abs(j) > offset) return -1;
  return (i + offset) * dim + j + offset;
}

function fortressSharedEdgeIsWalkable(a, b, x, z, floorY) {
  const aY = a ? getBlockSurfaceY(a, x, z) : floorY;
  const bY = b ? getBlockSurfaceY(b, x, z) : floorY;
  return Math.abs(aY - bY) <= 0.85;
}

// Count the component IDs on each accepted motif so a wall cannot cut off an
// existing route, and a new ramp cannot end in an unreachable raised pocket.
function fortressSurfaceComponents(activeCells, changes, floorY, groundOnly, baseline) {
  const dim = GRID_DIM;
  const offset = GRID_OFFSET;
  const seen = new Map();
  const componentIds = new Set();
  const queue = [];
  const blocksCell = (block) => block &&
    (block[7] === 9 || (groundOnly && (block[7] === 8 || block[5] !== floorY)));
  for (const key of activeCells) {
    if (seen.has(key) || blocksCell(changes.get(key))) continue;
    const id = baseline ? baseline.get(key) : key;
    if (componentIds.has(id)) return null;
    componentIds.add(id);
    queue.length = 0;
    queue.push(key);
    seen.set(key, id);
    for (let at = 0; at < queue.length; at++) {
      const current = queue[at];
      const i = Math.floor(current / dim) - offset;
      const j = current % dim - offset;
      const block = changes.get(current);
      for (const [di, dj] of FORTRESS_CELL_DIRECTIONS) {
        const next = fortressLocalKey(i + di, j + dj, dim, offset);
        if (!activeCells.has(next) || seen.has(next)) continue;
        const other = changes.get(next);
        if (blocksCell(other) ||
            (!groundOnly && !fortressSharedEdgeIsWalkable(block, other, i * 4 + di * 2, j * 4 + dj * 2, floorY))) continue;
        seen.set(next, id);
        queue.push(next);
      }
    }
  }
  return seen;
}

function buildFortressPrototype(floor, typeId, activeCells, isReserved) {
  const plan = FORTRESS_PROTOTYPE_PLANS[typeId];
  let best = new Map();
  if (!plan) return best;
  const floorY = floor * 14;
  const baseline = fortressSurfaceComponents(activeCells, best, floorY, false);
  const preferredSign = floor % 2 ? -1 : 1;
  const cellsAvailable = new Set();
  for (const key of activeCells) {
    const i = Math.floor(key / GRID_DIM) - GRID_OFFSET;
    const j = key % GRID_DIM - GRID_OFFSET;
    if (!isReserved(i, j)) cellsAvailable.add(key);
  }

  // Half-turns keep the plan aligned to the long and short axes of the arena.
  // Try the alternate orientation before dropping any obstructed motifs.
  for (let attempt = 0; attempt < 2; attempt++) {
    const sign = attempt === 0 ? preferredSign : -preferredSign;
    const worldZ = (j) => FORTRESS_CENTER_CELL_Z + j * sign;
    const worldKey = (i, j) => fortressLocalKey(i * sign, worldZ(j), GRID_DIM, GRID_OFFSET);
    const changes = new Map();
    const approaches = new Set();
    let accepted = 0;
    for (const m of plan) {
      if (m.cells.some(([i, j]) => {
        const key = worldKey(i, j);
        return !cellsAvailable.has(key) || changes.has(key) || approaches.has(key);
      }) || m.approaches.some(([i, j]) => {
        const key = worldKey(i, j);
        return !cellsAvailable.has(key) || changes.has(key);
      })) continue;

      for (const [i, j, height, tag, dx, dz, rise, depth = 1] of m.cells) {
        const x = i * sign * 4;
        const z = worldZ(j) * 4;
        const top = floorY + height;
        const bottom = Math.min(floorY - depth, top - rise - 0.9);
        changes.set(worldKey(i, j), [
          x - 2, x + 2, z - 2, z + 2, bottom, top, floor, tag,
          dx * sign, dz * sign, rise
        ]);
      }
      if (!fortressSurfaceComponents(activeCells, changes, floorY, true, baseline) ||
          !fortressSurfaceComponents(activeCells, changes, floorY, false, baseline)) {
        for (const [i, j] of m.cells) changes.delete(worldKey(i, j));
        continue;
      }
      for (const [i, j] of m.approaches) approaches.add(worldKey(i, j));
      accepted++;
    }
    if (accepted === plan.length) return changes;
    if (changes.size > best.size) best = changes;
  }
  return best;
}

function buildFortressNavigation(floor, surfaces) {
  const dim = GRID_DIM;
  const offset = GRID_OFFSET;
  const nodes = new Map();
  for (const [key, block] of surfaces) {
    if (block[7] === 9) continue;
    const x = (block[0] + block[1]) / 2;
    const z = (block[2] + block[3]) / 2;
    nodes.set(key, { key, x, y: getBlockSurfaceY(block, x, z), z, block, links: [] });
  }
  for (const node of nodes.values()) {
    const i = Math.floor(node.key / dim) - offset;
    const j = node.key % dim - offset;
    for (const [di, dj] of FORTRESS_CELL_DIRECTIONS) {
      if (di < 0 || dj < 0) continue; // add each undirected edge once
      const next = nodes.get(fortressLocalKey(i + di, j + dj, dim, offset));
      if (!next || !fortressSharedEdgeIsWalkable(node.block, next.block, node.x + di * 2, node.z + dj * 2)) continue;
      node.links.push(next);
      next.links.push(node);
    }
  }
  return { floor, dim, offset, nodes, flows: new Map() };
}

function getFortressNavNodeAt(nav, x, z) {
  return nav.nodes.get(fortressLocalKey(Math.round(x / 4), Math.round(z / 4), nav.dim, nav.offset));
}

function getFortressNavTarget(nav, x, z) {
  const cell = getFortressNavNodeAt(nav, x, z);
  if (cell) return cell;
  let nearest;
  let best = Infinity;
  for (const candidate of nav.nodes.values()) {
    const distSq = (x - candidate.x) ** 2 + (z - candidate.z) ** 2;
    if (distSq < best) {
      best = distSq;
      nearest = candidate;
    }
  }
  return nearest;
}

function getFortressNavWaypoint(nav, x, z, target, goalX = target?.x, goalZ = target?.z) {
  if (!target) return undefined;
  const cell = getFortressNavNodeAt(nav, x, z);
  if (!cell) return getFortressNavTarget(nav, x, z);
  if (cell === target) return getFortressNavNodeAt(nav, goalX, goalZ) === cell ? undefined : target;

  let flow = nav.flows.get(target.key);
  if (!flow) {
    flow = new Map([[target.key, target]]);
    const queue = [target];
    for (let at = 0; at < queue.length; at++) {
      const current = queue[at];
      for (const next of current.links) {
        if (flow.has(next.key)) continue;
        flow.set(next.key, current);
        queue.push(next);
      }
    }
    if (nav.flows.size >= FORTRESS_NAV_FLOW_LIMIT) nav.flows.delete(nav.flows.keys().next().value);
    nav.flows.set(target.key, flow);
  }
  return flow.get(cell.key) || cell;
}
