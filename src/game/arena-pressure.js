/* Волны открытых арен: сухие входы, запас под орду и распределение по живым игрокам. */
function makeArenaPressure(floor) {
  return { floor, elapsed: 0, nextPatrol: 2, nextHorde: 15, waveIndex: 0, hordeEta: null };
}

function setEnemySpawnSurface(enemy, y) {
  enemy.groundY = y;
  if (enemy.type === 'r') enemy.anchorY = y;
  if (enemy.voidJelly) enemy.voidJelly.floorY = y;
  const offsetY = enemy.mobProfile?.spawnOffsetY ? enemy.mobProfile.spawnOffsetY(enemy) : (enemy.hoverHeight || 0);
  enemy.startY = y - 2.6;
  enemy.targetY = y + offsetY;
  enemy.y = enemy.startY;
}

function isFortressUnitOnFloor(unit, floor) {
  return Math.abs((unit.lastGroundY ?? unit.y) - floor * 14) < 8;
}

function spawnArenaWave(floor, wave, kind, defending = false) {
  const course = fortressCourseByFloor[floor];
  const living = getLivingPlayers();
  const squad = course ? living.filter((unit) => isPlayerUnitAlive(unit) && isFortressUnitOnFloor(unit, floor)) : living;
  if (!squad.length) return 0;
  const horde = kind === 'horde';
  const boss = kind === 'boss';
  const extra = state.playerCount - 1;
  const desired = horde ? 27 + extra * (course ? 8 : 5)
    : (boss ? 7 : defending ? 13 : 11) + extra * (course ? (boss ? 4 : 5) : 3);
  const cap = horde ? 100 + extra * (course ? 16 : 12)
    : (boss ? 34 : 54) + extra * (course ? 13 : 10);
  const count = Math.min(desired, cap - state.enemies.length);
  if (count <= 0) return 0;

  const entries = [];
  const addEntry = (x, z, b) => {
    if (!b || b[7] === 9 || (course && b[7] !== 0)) return;
    const y = getBlockSurfaceY(b, x, z);
    if (y <= state.lavaY + 0.55) return;
    for (const unit of squad) {
      if ((unit.x - x) ** 2 + (unit.z - z) ** 2 < 10 ** 2) return;
    }
    entries.push({ x, z, y, b });
  };
  if (course) {
    for (const [x, z, b] of course.spawnSites) addEntry(x, z, b);
  } else {
    const authored = defending ? COURTYARD.defenseEntries : COURTYARD.patrolEntries;
    for (const [x, z] of authored) addEntry(x, z, getCourtyardCellAt(x, z)?.block);
  }

  const siteUse = course ? new Map() : null;
  const groups = squad.map((unit) => {
    const nearby = [];
    const consider = (entry, priority = 0) => {
      const distSq = (unit.x - entry.x) ** 2 + (unit.z - entry.z) ** 2;
      if (distSq > 46 ** 2 || Math.abs(entry.y - unit.y) > 9) return;
      // Орда выходит из нескольких мест; не ставим все группы на одной прямой.
      const congestion = siteUse ? (siteUse.get(entry) || 0) * 16 : 0;
      nearby.push([Math.abs(Math.sqrt(distSq) - (horde ? 24 : 19)) + priority + congestion, entry]);
    };
    for (const entry of entries) consider(entry);
    if (!course && nearby.length < (horde ? 3 : 2)) {
      const ix = Math.round(unit.x / 4);
      const iz = Math.round(unit.z / 4);
      for (let i = ix - 8; i <= ix + 8; i += 2) {
        for (let j = iz - 8; j <= iz + 8; j += 2) {
          const x = i * 4;
          const z = j * 4;
          if (z < -12 || (defending && z > 12) || (unit.x - x) ** 2 + (unit.z - z) ** 2 < 12 ** 2) continue;
          const b = getCourtyardCellAt(x, z)?.block;
          if (!b || b[7] !== 0 || b[5] <= state.lavaY + 0.55 ||
              squad.some((other) => (other.x - x) ** 2 + (other.z - z) ** 2 < 10 ** 2)) continue;
          consider({ x, z, y: b[5], b }, 4);
        }
      }
    }
    nearby.sort((a, b) => a[0] - b[0]);
    const selected = [];
    for (const [, entry] of nearby) {
      if (selected.some((pt) => (pt.x - entry.x) ** 2 + (pt.z - entry.z) ** 2 < 12 ** 2)) continue;
      selected.push(entry);
      if (siteUse) siteUse.set(entry, (siteUse.get(entry) || 0) + 1);
      if (selected.length >= (horde ? 4 : 3)) break;
    }
    return { unit, selected };
  }).filter((entry) => entry.selected.length);
  if (!groups.length) return 0;

  let spawned = 0;
  const spread = course ? 2 : 3;
  for (let i = 0; i < count; i++) {
    const { unit, selected } = groups[(wave + i) % groups.length];
    const entry = selected[(wave + Math.floor(i / groups.length)) % selected.length];
    const x = entry.x + (Math.random() - 0.5) * spread;
    const z = entry.z + (Math.random() - 0.5) * spread;
    const y = getBlockSurfaceY(entry.b, x, z);
    if (y <= state.lavaY + 0.15) continue;
    const variant = (i + wave) % (horde ? 9 : 6);
    const type = variant === 5 ? 'r' : floor >= 3 && variant === 3 ? 'l' : floor >= 7 && variant === 8 ? 't' : 's';
    const enemy = spawnEnemy(type, x, z, (1 + floor * 0.085) * (horde ? 0.84 : 1));
    enemy.courtyard = floor === 0;
    if (course) {
      enemy.fortressFloor = floor;
      enemy.retargetTimer = enemy.risingDuration + 1.5;
    }
    enemy.targetPlayer = unit;
    setEnemySpawnSurface(enemy, y);
    if (horde && i < Math.min(groups.length * 2, 4)) spawnWaveRingEffect(x, y + 0.12, z, 3, 0xff6e42);
    spawned++;
  }
  if (horde && spawned) {
    playSound('summon');
    showToast(`Орда! ${spawned} врагов входят с разных направлений`, 3.4);
  }
  return spawned;
}

function updateArenaPatrol(pressure, dt, boss = false) {
  pressure.elapsed += dt;
  const time = pressure.elapsed;
  if (!boss && time >= pressure.nextHorde) {
    spawnArenaWave(pressure.floor, pressure.waveIndex++, 'horde');
    pressure.nextHorde += 26;
    pressure.nextPatrol = Math.max(pressure.nextPatrol, time + 3);
  } else if (time >= pressure.nextPatrol) {
    spawnArenaWave(pressure.floor, pressure.waveIndex++, boss ? 'boss' : 'patrol');
    pressure.nextPatrol += boss ? 9 : 6.5;
  }
  pressure.hordeEta = !boss && pressure.nextHorde - time <= 3 ? Math.ceil(pressure.nextHorde - time) : null;
}
