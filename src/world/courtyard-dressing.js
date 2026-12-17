/* Сначала выбираем площадку награды, затем рассаживаем мелкий декор вокруг маршрутов. */
function chooseCourtyardSupplySite(seed) {
  let best = null;
  let score = -Infinity;
  for (const x of [-36, -24, 24, 36]) {
    for (const z of [92, 104]) {
      const cell = getCourtyardCellAt(x, z);
      if (cell.block[7] !== 0 || cell.links.length !== 4 ||
          COURTYARD.patrolEntries.some(([px, pz]) => (px - x) ** 2 + (pz - z) ** 2 < 36)) continue;
      const rank = cell.block[5] + seededRandom(seed, 'courtyard-supply', cell.key);
      if (rank > score) {
        best = { x, y: cell.block[5], z };
        score = rank;
      }
    }
  }
  return best;
}

function planCourtyardLoot(seed) {
  const supply = chooseCourtyardSupplySite(seed);
  const sites = supply ? [supply] : [];
  if (activeCampaignModeId !== 'fortress_12') return sites;

  const { forge, cache, patrolEntries, defenseEntries } = COURTYARD;
  const reserved = [[forge.x, forge.z], [cache.x, cache.z], ...patrolEntries, ...defenseEntries];
  const zones = [
    ['relic', -32, 112, 16],
    ['rune', -32, 32, 13],
    ['supply', -64, 72, 18],
    ['supply', 64, 60, 18]
  ];
  for (const [kind, cx, cz, extent] of zones) {
    let best = null;
    let bestRank = Infinity;
    for (const { x, z, block, links, key } of courtyardCells.values()) {
      if (Math.abs(x - cx) > extent || Math.abs(z - cz) > extent ||
          block[6] !== 0 || block[7] !== 0 || links.length !== 4 ||
          links.some(({ block: neighbor }) => neighbor[7] !== 0 || neighbor[5] !== block[5]) ||
          reserved.some(([px, pz]) => (px - x) ** 2 + (pz - z) ** 2 < 64) ||
          sites.some((site) => (site.x - x) ** 2 + (site.z - z) ** 2 < 100)) continue;
      const rank = (cx - x) ** 2 + (cz - z) ** 2 + 30 * seededRandom(seed, 'courtyard-loot', key);
      if (rank < bestRank) {
        bestRank = rank;
        best = { x, y: block[5], z, kind };
      }
    }
    if (best) sites.push(best);
  }
  return sites;
}

const COURTYARD_DRESSING_REGIONS = {
  low: {
    density: 0.32, grassShare: 0.63, timberShare: 0,
    rubble: [0x76655a, 0x514942, 0x978174],
    grass: [0xaa8952, 0x765635, 0xc29653]
  },
  west: {
    density: 0.24, grassShare: 0.18, timberShare: 0,
    rubble: [0x626e71, 0x424c55, 0x929a94],
    grass: [0x8b8a60, 0x676b51, 0xa19c69]
  },
  east: {
    density: 0.31, grassShare: 0.12, timberShare: 0.54,
    rubble: [0x9b8165, 0x665746, 0xc0a07a],
    grass: [0x9e8c51, 0x806c3f, 0xb2995e],
    timber: [0x76523c, 0x54342a, 0x97704c]
  },
  inner: {
    density: 0.20, grassShare: 0.24, timberShare: 0,
    rubble: [0x807673, 0x5a5052, 0xa29184],
    grass: [0x837945, 0x625435, 0x9d8753]
  }
};

function courtyardMasonryColor(x, z) {
  return z > 96 ? 0x88776c : x < -64 ? 0x819597 : x > 36 ? 0xab896d : 0x95847b;
}

function planCourtyardDressing(seed, lootSites) {
  const { start, forge, cache, landing, patrolEntries, defenseEntries } = COURTYARD;
  const reserved = [
    [0, start.z, 10], [forge.x, forge.z, 10], [cache.x, cache.z, 7],
    [landing.x, landing.z, 8], ...patrolEntries.map(([x, z]) => [x, z, 4.5]),
    ...defenseEntries.map(([x, z]) => [x, z, 4.5])
  ];
  for (const site of lootSites) reserved.push([site.x, site.z, 6]);
  const sites = [];
  for (const cell of courtyardCells.values()) {
    const { x, z, block, links, key } = cell;
    const y = block[5];
    if (block[6] !== 0 || block[7] !== 0 || links.length !== 4 ||
        links.some((next) => next.block[7] !== 0 || Math.abs(next.block[5] - y) > 0.1)) continue;
    if (Math.abs(x) <= 8 || (z >= 12 && Math.abs(Math.abs(x) - 84) <= 4) ||
        (x <= -40 && x >= -56 && z >= 8 && z <= 56) ||
        (x >= 44 && x <= 56 && z >= -8 && z <= 56) ||
        (x < -56 && (z === 12 || z === 16 || z === 40 || z === 44)) ||
        (x > 56 && (z === 24 || z === 28 || z === 68 || z === 72)) ||
        (Math.abs(x) === 96 && z <= 20)) continue;
    const region = z >= 96 || (z >= 68 && Math.abs(x) <= 56) ? COURTYARD_DRESSING_REGIONS.low :
      x < -36 ? COURTYARD_DRESSING_REGIONS.west :
      x > 32 ? COURTYARD_DRESSING_REGIONS.east : COURTYARD_DRESSING_REGIONS.inner;
    if (seededRandom(seed, 'courtyard-dressing-density', key) > region.density) continue;
    if (reserved.some(([px, pz, radius]) => (x - px) ** 2 + (z - pz) ** 2 < radius ** 2)) continue;
    if (sites.some((spot) => (spot.x - x) ** 2 + (spot.z - z) ** 2 < 49)) continue;
    const variant = seededRandom(seed, 'courtyard-dressing-shape', key);
    const kind = variant < region.grassShare ? 'grass' :
      variant < region.grassShare + region.timberShare ? 'timber' : 'rubble';
    sites.push({
      x, y, z, kind, colors: region[kind],
      yaw: seededRandom(seed, 'courtyard-dressing-yaw', key) * TWO_PI,
      scale: 0.82 + seededRandom(seed, 'courtyard-dressing-size', key) * 0.66
    });
  }
  return sites;
}

function addCourtyardDressing(seed, lootSites, rubbleWalls) {
  const sites = planCourtyardDressing(seed, lootSites);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (const kind of ['rubble', 'grass', 'timber']) {
    const group = sites.filter((site) => site.kind === kind);
    if (!group.length) continue;
    const geo = kind === 'grass' ? new THREE.ConeGeometry(0.5, 1, 4)
      : kind === 'timber' ? new THREE.BoxGeometry(1, 1, 1) : new THREE.DodecahedronGeometry(0.5);
    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.96, emissive: 0x827265, emissiveIntensity: 0.18, flatShading: true
    });
    const mesh = new THREE.InstancedMesh(geo, mat, group.length * 3);
    mesh.name = `Courtyard dressing: ${kind}`;
    mesh.frustumCulled = false;
    for (let i = 0; i < group.length; i++) {
      const { x, y, z, yaw, scale, colors } = group[i];
      for (let j = 0; j < 3; j++) {
        const angle = yaw + TWO_PI * j / 3;
        const r = scale * (j === 0 ? 0 : kind === 'grass' ? 0.18 : 0.56);
        const height = scale * (kind === 'grass' ? 0.68 - 0.13 * j
          : kind === 'timber' ? 0.12 : 0.53 - 0.12 * j);
        dummy.position.set(x + r * Math.cos(angle), y + height * 0.38, z + r * Math.sin(angle));
        dummy.rotation.set(kind === 'grass' ? (j - 1) * 0.16 : 0, angle, kind === 'rubble' ? 0.31 * j : 0);
        dummy.scale.set(scale * (kind === 'timber' ? 1.25 : kind === 'grass' ? 0.09 : 1 - 0.19 * j),
          height, scale * (kind === 'timber' ? 0.28 : kind === 'grass' ? 0.08 : 0.74 - 0.13 * j));
        dummy.updateMatrix();
        mesh.setMatrixAt(i * 3 + j, dummy.matrix);
        mesh.setColorAt(i * 3 + j, tint.setHex(colors[j]));
      }
    }
    courtyardDecor.add(mesh);
  }

  // Навершия не выступают за основания стен и не занимают проходы.
  const coping = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ roughness: 0.94, emissive: 0x847367, emissiveIntensity: 0.19 }),
    rubbleWalls.length * 2);
  coping.name = 'Courtyard broken wall coping';
  coping.frustumCulled = false;
  rubbleWalls.forEach(([minX, , minZ, , , top], i) => {
    const x = minX + 2;
    const z = minZ + 2;
    const key = courtyardCellKey(x / 4, z / 4);
    for (let j = 0; j < 2; j++) {
      const variant = seededRandom(seed, 'courtyard-coping', key * 2 + j);
      const height = 0.22 + variant * 0.36;
      dummy.position.set(x + (j ? 0.83 : -0.83), top + height * 0.5, z + (variant - 0.5) * 0.9);
      dummy.rotation.set(0, (variant - 0.5) * 0.6, 0);
      dummy.scale.set(1.32, height, 1.42 + 0.64 * variant);
      dummy.updateMatrix();
      coping.setMatrixAt(i * 2 + j, dummy.matrix);
      tint.setHex(courtyardMasonryColor(x, z));
      coping.setColorAt(i * 2 + j, tint.offsetHSL(0, 0, 0.045 + 0.12 * variant));
    }
  });
  courtyardDecor.add(coping);

  // Полотнища висят на стенах, не добавляя коллизий на земле.
  const fabric = new THREE.BufferGeometry();
  fabric.setAttribute('position', new THREE.Float32BufferAttribute([
    -0.8, 0, 0, -0.77, -2.65, 0.10, 0, -2.18, 0.05,
    -0.8, 0, 0, 0, -2.18, 0.05, 0.8, 0, 0,
    0.8, 0, 0, 0, -2.18, 0.05, 0.74, -2.88, 0.12
  ], 3));
  fabric.computeVertexNormals();
  const banners = [
    [-8, 15.9, 14.04, 0, 0xac6551, 1.55, 1.28], [8, 15.9, 14.04, 0, 0xac6551, 1.55, 1.28],
    [-20, 14.1, 14.04, 0, 0x964b38, 1.32, 1.10], [20, 14.1, 14.04, 0, 0x964b38, 1.32, 1.10],
    [-12, 9.5, 121.96, Math.PI, 0xc38159, 1.55, 1.58], [12, 9.5, 121.96, Math.PI, 0xc38159, 1.55, 1.58],
    [-105.96, 14.4, 36, Math.PI / 2, 0x68aaa2, 1.65, 1.68],
    [105.96, 16.3, 28, -Math.PI / 2, 0xc89553, 1.65, 1.72],
    [-16, 0.92, 134.04, 0, 0xb97850, 1.64, 0.96],
    [-24, 3.4, 58.04, 0, 0xa36c59, 1.55, 0.94],
    [20, 3.25, 50.04, 0, 0xc69456, 1.48, 0.92],
    [-16, 10.75, 6.04, 0, 0x779a88, 1.34, 0.80],
    [20, 11.25, 6.04, 0, 0xaa674c, 1.34, 0.96]
  ];
  const flags = new THREE.InstancedMesh(fabric, new THREE.MeshStandardMaterial({
    side: THREE.DoubleSide, roughness: 0.92, emissive: 0x78534a, emissiveIntensity: 0.24
  }), banners.length);
  flags.name = 'Courtyard wall banners';
  flags.frustumCulled = false;
  banners.forEach(([x, y, z, yaw, color, width, height], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(width, height, 1);
    dummy.updateMatrix();
    flags.setMatrixAt(i, dummy.matrix);
    flags.setColorAt(i, tint.setHex(color));
  });
  courtyardDecor.add(flags);
}
