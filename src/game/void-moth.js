function buildVoidMoth(art) {
  const ink = 0x181026;
  const membrane = 0x34214a;
  const chitin = 0x654786;
  const vein = 0xa565dc;
  const halo = 0xd598ff;
  const core = 0xffe9ff;
  const facet = new THREE.IcosahedronGeometry(1, 0);
  const shard = new THREE.OctahedronGeometry(1);
  const wisp = new THREE.TetrahedronGeometry(1);
  const forewing = [[0.03, 0.06], [0.44, 0.47], [0.91, 0.82], [1.50, 1.09], [2.16, 1.25],
    [2.04, 0.98], [2.15, 0.88], [1.88, 0.77], [1.72, 0.55], [1.49, 0.63],
    [1.22, 0.36], [0.94, 0.43], [0.63, 0.17], [0.25, -0.03]];
  const hindwing = [[0.04, -0.16], [0.45, 0.01], [0.79, 0.12], [1.18, 0.17], [1.60, 0.06],
    [1.74, -0.19], [1.53, -0.26], [1.51, -0.49], [1.27, -0.44], [1.04, -0.72],
    [0.94, -0.61], [0.68, -1.03], [0.55, -0.67], [0.27, -0.48]];

  // Flat, two-sided veins keep the chitin framework visible even during a backstroke.
  function rib(node, side, points, width, color, glow = false) {
    const edges = points.map(([x, y], i) => {
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(i + 1, points.length - 1)];
      const dx = side * (b[0] - a[0]);
      const dy = b[1] - a[1];
      const thickness = width * (1 - 0.79 * i / (points.length - 1)) / Math.hypot(dx, dy);
      return [x * side - dy * thickness, y + dx * thickness,
        x * side + dy * thickness, y - dx * thickness];
    });
    const vertices = [];
    const z = 0.026;
    for (let i = 1; i < edges.length; i++) {
      const [ax, ay, bx, by] = edges[i - 1];
      const [cx, cy, dx, dy] = edges[i];
      vertices.push(ax, ay, z, bx, by, z, cx, cy, z, cx, cy, z, bx, by, z, dx, dy, z,
        ax, ay, -z, cx, cy, -z, bx, by, -z, cx, cy, -z, dx, dy, -z, bx, by, -z);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    art.part(node, geometry, color, undefined, undefined, undefined, glow);
  }

  for (const side of [-1, 1]) {
    const node = side < 0 ? 'leftWing' : 'rightWing';
    art.joint(node, 'body', [0.08 * side, 0, -0.10]);
    art.panel(node, forewing.map(([x, y]) => [x * side, y]), 0.041, membrane);
    art.panel(node, hindwing.map(([x, y]) => [x * side, y]), 0.032, ink);
    rib(node, side, [[0.10, 0.05], [0.54, 0.48], [1.16, 0.86], [1.68, 1.10], [2.11, 1.22]], 0.047, chitin);
    rib(node, side, [[0.20, 0.07], [0.66, 0.37], [1.32, 0.68], [1.95, 0.91]], 0.025, vein, true);
    rib(node, side, [[0.68, 0.38], [0.98, 0.48], [1.50, 0.67], [1.70, 0.59]], 0.015, chitin);
    rib(node, side, [[1.32, 0.68], [1.53, 0.87], [1.64, 1.11]], 0.017, vein, true);
    rib(node, side, [[0.14, -0.24], [0.56, -0.20], [1.06, -0.24], [1.51, -0.30]], 0.037, chitin);
    rib(node, side, [[0.34, -0.20], [0.64, -0.37], [0.69, -0.92]], 0.021, vein, true);
    rib(node, side, [[0.72, -0.23], [1.21, -0.10], [1.65, -0.16]], 0.015, vein, true);
    art.part(node, shard, chitin, [side * 1.47, 0.82, 0], [0, 0, -0.6 * side], [0.085, 0.18, 0.051]);
    art.part(node, shard, halo, [side * 1.47, 0.82, 0], [0, 0, -0.6 * side], [0.039, 0.10, 0.063], true);
    art.part(node, shard, vein, [side * 1.05, -0.33, 0], [0, 0, -0.8 * side], [0.05, 0.12, 0.048], true);

    const elbow = [side * 0.24, 0.51, 0.24];
    const tip = [side * 0.57, 0.67, 0.18];
    art.spike('body', [side * 0.09, 0.31, 0.22], elbow, 0.030, 0.020, vein, true, 3);
    art.spike('body', elbow, tip, 0.020, 0.006, halo, true, 3);
    art.part('body', shard, core, tip, [0, 0, -1.1 * side], [0.022, 0.052, 0.022], true);
    art.spike('body', [side * 0.22, 0.09, 0.01], [side * 0.15, -0.36, 0.19], 0.071, 0.023, chitin, false, 3);
  }

  art.part('body', facet, ink, [0, 0.04, -0.07], [0, 0.4, 0], [0.23, 0.42, 0.24]);
  art.part('body', facet, membrane, [0, 0.26, 0.17], undefined, [0.18, 0.15, 0.17]);
  art.part('body', shard, halo, [0, -0.06, 0.15], undefined, [0.18, 0.26, 0.17], true);
  art.part('body', shard, core, [0, -0.04, 0.28], undefined, [0.093, 0.16, 0.08], true);
  art.part('body', shard, chitin, [0, -0.33, -0.11], [0.5, 0, 0], [0.16, 0.33, 0.19]);
  art.part('body', shard, vein, [0, -0.40, 0.048], [0.45, 0, 0], [0.065, 0.12, 0.07], true);

  // The tapered, broken wake shares the instance instead of allocating trails per moth.
  art.part('body', wisp, membrane, [0.04, -0.23, -0.52], [0.32, 0.16, 0.8], [0.30, 0.16, 0.62]);
  art.part('body', wisp, chitin, [-0.12, -0.10, -0.73], [-0.24, -0.22, 0], [0.12, 0.12, 0.37]);
  art.part('body', wisp, membrane, [0.22, -0.35, -1.03], [0.40, 0.20, 0.4], [0.16, 0.14, 0.42]);
  art.part('body', shard, vein, [0.27, -0.31, -1.24], [0.36, -0.10, 0], [0.044, 0.052, 0.12], true);
}

const VOID_MOTH_HOVER = 0.97;
const VOID_MOTH_POLLEN_RADIUS = 2.05;
const VOID_MOTH_POLLEN_TELL = 0.56;
const VOID_MOTH_BLINK_TELL = 0.31;
const VOID_MOTH_POLLEN = { pull: 2.2, shade: 1.15, vertical: 1.4 };

function aimVoidMothBlink(enemy, target, dist) {
  const dx = (target.x - enemy.x) / dist;
  const dz = (target.z - enemy.z) / dist;
  const advance = dist > 4.4 ? 1.7 : -0.45;
  const flank = Math.sin(enemy.mothSeed + state.elapsedTime * 2.1) < 0 ? -2.25 : 2.25;
  const x = enemy.x + dx * advance + dz * flank;
  const z = enemy.z + dz * advance - dx * flank;
  const floor = getGroundHeightAt(x, enemy.y, z);
  if (floor <= state.lavaY + 0.1 || Math.abs(floor + VOID_MOTH_HOVER - enemy.y) > 1.25 ||
      isArenaBarrierAt(x, floor + VOID_MOTH_HOVER, z)) return false;

  enemy.mothPhase = 'blink';
  enemy.mothPhaseTime = 0;
  enemy.mothMarkX = x;
  enemy.mothMarkZ = z;
  enemy.facingYaw = Math.atan2(x - enemy.x, z - enemy.z);
  voidMobWarning(x, floor, z, 0.73, VOID_MOTH_BLINK_TELL);
  return true;
}

const VOID_MOTH = {
  hp: 9,
  speed: 4.25,
  radius: 0.46,
  flying: true,

  spawnOffsetY() {
    return VOID_MOTH_HOVER;
  },
  init(enemy) {
    // Shared cadence, staggered by spawn order: coherent arcs without a neighbor scan.
    const seed = (enemy.aggroSlot * 0.61803398875 % 1) * Math.PI * 2;
    enemy.mothSeed = seed;
    enemy.mothPhase = 'flight';
    enemy.mothPhaseTime = 0;
    enemy.mothPollenCooldown = 0.9 + 0.35 * seed;
    enemy.mothBlinkCooldown = 2.2 + 0.55 * seed;
    enemy.mothBlocked = false;
    enemy.targetY += VOID_MOTH_HOVER;
  },

  move(enemy, target, dt, motion) {
    if (enemy.mothPhase !== 'flight') {
      motion.navigate = false;
      motion.vx = motion.vz = 0;
      return;
    }
    enemy.mothFromX = enemy.x;
    enemy.mothFromZ = enemy.z;
    if (enemy.mothBlocked || Math.abs(enemy.y - target.y - VOID_MOTH_HOVER) > 1.85) return;

    const time = state.elapsedTime;
    const weave = Math.sin(time * 5.4 + enemy.mothSeed);
    const raid = Math.cos(time * 2.45 + enemy.mothSeed);
    const orbit = motion.distance < 4.7;
    const radius = 2.5 + 0.63 * raid;
    const inward = orbit ? Math.max(-0.65, Math.min(1, 0.72 * (motion.distance - radius))) : 0.90;
    const tangent = orbit ? 0.61 + 0.24 * weave : 0.26 * weave;
    if (orbit && motion.ux === 0 && motion.uz === 0) {
      motion.vx = motion.speed * Math.sin(enemy.mothSeed) * 0.74;
      motion.vz = motion.speed * Math.cos(enemy.mothSeed) * 0.74;
    } else {
      motion.vx = motion.speed * (motion.ux * inward + motion.uz * tangent);
      motion.vz = motion.speed * (motion.uz * inward - motion.ux * tangent);
    }
    motion.navigate = !orbit;
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const phase = enemy.mothPhase;
    enemy.mothPhaseTime += dt;
    enemy.mothPollenCooldown -= dt;
    enemy.mothBlinkCooldown -= dt;
    enemy.mothBlocked = blocked;
    const floor = groundY > state.lavaY + 0.05 ? groundY : Math.max(state.lavaY, target.lastGroundY ?? target.y);
    const beat = state.elapsedTime * 5.4 + enemy.mothSeed;
    const flutter = Math.sin(beat);
    const hover = VOID_MOTH_HOVER + (phase === 'flight' ? 0.21 : 0.035) * flutter;
    enemy.y += (floor + hover - enemy.y) * Math.min(1, dt * 6);

    if (phase === 'flight') {
      const movedX = enemy.x - enemy.mothFromX;
      const movedZ = enemy.z - enemy.mothFromZ;
      enemy.facingYaw = movedX || movedZ ? Math.atan2(movedX, movedZ)
        : Math.atan2(target.x - enemy.x, target.z - enemy.z);
      enemy.roll = 0.09 + 0.27 * flutter;
      enemy.pitch = 0.13 * Math.cos(beat);
      if (Math.abs(enemy.y - target.y - VOID_MOTH_HOVER) > 1.45) return;

      if (enemy.mothPollenCooldown <= 0 && dist < 3.15) {
        const aim = Math.min(1, 1.25 / Math.max(0.001, dist));
        const x = enemy.x + (target.x - enemy.x) * aim;
        const z = enemy.z + (target.z - enemy.z) * aim;
        const y = getGroundHeightAt(x, target.y, z);
        if (y > state.lavaY + 0.1 && Math.abs(y - (target.lastGroundY ?? target.y)) < 1.25 &&
            !isArenaBarrierAt(x, y + 0.62, z)) {
          enemy.mothPhase = 'pollen';
          enemy.mothPhaseTime = 0;
          enemy.mothMarkX = x;
          enemy.mothMarkY = y;
          enemy.mothMarkZ = z;
          enemy.facingYaw = Math.atan2(x - enemy.x, z - enemy.z);
          voidMobWarning(x, y, z, VOID_MOTH_POLLEN_RADIUS, VOID_MOTH_POLLEN_TELL);
          return;
        }
        enemy.mothPollenCooldown = 0.25;
      }
      if (enemy.mothBlinkCooldown <= 0 && dist > 0.15 && dist < 10.5) {
        enemy.mothBlinkCooldown = 4.2 + 0.36 * enemy.mothSeed;
        if (!aimVoidMothBlink(enemy, target, dist)) enemy.mothBlinkCooldown = 0.85;
      }
      return;
    }

    const elapsed = enemy.mothPhaseTime;
    enemy.roll *= Math.max(0, 1 - dt * 10);
    if (phase === 'pollen') {
      const charge = Math.min(1, elapsed / VOID_MOTH_POLLEN_TELL);
      enemy.attackPose = -charge;
      enemy.pitch = -0.29 * charge;
      enemy.scaleXZ = 1 + 0.26 * charge;
      enemy.scaleY = 1 - 0.14 * charge;
      if (charge < 1) return;
      const x = enemy.mothMarkX;
      const y = enemy.mothMarkY;
      const z = enemy.mothMarkZ;
      voidMobPulse(enemy, x, y, z, VOID_MOTH_POLLEN_RADIUS, 4, VOID_MOTH_POLLEN);
      spawnWaveRingEffect(x, y, z, VOID_MOTH_POLLEN_RADIUS, 0xc076ff);
      spawnSparkBurst(x, y + 0.55, z, 12, 'void');
      enemy.mothPollenCooldown = 2.8 + 0.24 * enemy.mothSeed;
    } else if (phase === 'blink') {
      const charge = Math.min(1, elapsed / VOID_MOTH_BLINK_TELL);
      enemy.attackPose = -charge;
      enemy.scaleXZ = 1 - 0.58 * charge;
      enemy.scaleY = 1 + 0.32 * charge;
      enemy.pitch = 0.43 * charge;
      if (charge < 1) return;
      const x = enemy.x;
      const y = enemy.y;
      const z = enemy.z;
      if (tryVoidMobBlink(enemy, enemy.mothMarkX, enemy.mothMarkZ, VOID_MOTH_HOVER)) {
        spawnSparkBurst(x, y, z, 5, 'void');
        spawnWaveRingEffect(x, y - 0.22, z, 0.83, 0x884dbd);
        spawnSparkBurst(enemy.x, enemy.y, enemy.z, 7, 'void');
        spawnWaveRingEffect(enemy.x, enemy.y - 0.22, enemy.z, 0.91, 0xd183ff);
      }
    } else {
      const recovery = Math.max(0, 1 - elapsed / 0.28);
      enemy.scaleXZ = 1 + 0.16 * recovery;
      enemy.scaleY = 1 + 0.17 * recovery;
      enemy.pitch = 0.16 * recovery;
      enemy.attackPose = recovery;
      enemy.pulsePose = recovery;
      if (recovery === 0) enemy.mothPhase = 'flight';
      return;
    }

    enemy.mothPhase = 'recover';
    enemy.mothPhaseTime = 0;
    enemy.attackPose = 1;
    enemy.pulsePose = 1;
    enemy.scaleXZ = 1.16;
    enemy.scaleY = 1.17;
  },

  die(enemy) {
    spawnWaveRingEffect(enemy.x, enemy.y - 0.16, enemy.z, 1.12, 0xf0ccff);
    spawnSparkBurst(enemy.x, enemy.y, enemy.z, 12, 'void');
  }
};
