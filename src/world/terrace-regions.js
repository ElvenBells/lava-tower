/* Макротайл 12×12 м: площадка из 3×3 плит и наклонная плита на ребре входа. */
function isTerracePatchCell({ firstX, firstZ, sizeX, sizeZ }, x, z) {
  const fromX = Math.abs(x) - firstX + 4;
  const fromZ = z - firstZ + 4;
  return fromX >= 0 && fromX < sizeX * 12 && fromZ >= 0 && fromZ < sizeZ * 12;
}

function growTerracePatch(seed, { side, firstX, firstZ, sizeX, sizeZ, baseY, riseChance, maxLevel, stepHeight }, add) {
  const salt = side < 0 ? 'courtyard-west-terraces' : 'courtyard-east-terraces';
  let draw = 0;
  const random = () => seededRandom(seed, salt, draw++);
  const tiles = Array.from({ length: sizeX * sizeZ }, (_, index) => ({
    i: index % sizeX,
    j: Math.floor(index / sizeX),
    level: -1,
    parent: null
  }));
  const frontier = [];
  const enter = (tile, parent) => {
    tile.parent = parent;
    tile.level = parent ? Math.min(maxLevel, parent.level + (random() < riseChance ? 1 : 0)) : 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const i = tile.i + di;
      const j = tile.j + dj;
      if (i < 0 || i >= sizeX || j < 0 || j >= sizeZ) continue;
      const next = tiles[j * sizeX + i];
      if (next.level < 0) frontier.push({ next, parent: tile });
    }
  };

  // Два плоских входа с главной дороги. Даже если боковые ветки поднимутся,
  // между входами остаётся открытая петля через низину, а не тупик лабиринта.
  enter(tiles[0], null);
  enter(tiles[sizeX], null);
  while (frontier.length) {
    const index = Math.floor(random() * frontier.length);
    const edge = frontier[index];
    frontier[index] = frontier[frontier.length - 1];
    frontier.pop();
    if (edge.next.level < 0) enter(edge.next, edge.parent);
  }

  for (const tile of tiles) {
    const x = side * (firstX + tile.i * 12);
    const z = firstZ + tile.j * 12;
    const y = baseY + tile.level * stepHeight;
    const climbs = tile.parent && tile.level > tile.parent.level;
    const downX = climbs ? (tile.parent.i - tile.i) * side : 0;
    const downZ = climbs ? tile.parent.j - tile.j : 0;
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const ramp = climbs && dx === downX && dz === downZ;
        add(x + dx * 4, z + dz * 4, y, ramp ? stepHeight : 0,
          ramp ? downX : 0, ramp ? downZ : 0, 0, baseY - 1);
      }
    }
  }
}
