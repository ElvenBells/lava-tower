function buildVoidEye(art) {
  const obsidian = 0x20152e;
  const slate = 0x483257;
  const cut = 0x78538b;
  const violet = 0xac59f4;
  const lilac = 0xdb9cff;
  const white = 0xffe5ff;
  const full = Math.PI * 2;
  const sphere = new THREE.SphereGeometry(1, 18, 12);
  const stone = new THREE.IcosahedronGeometry(1, 0);
  const lens = (joint, color, position, scale, light = false) =>
    art.part(joint, sphere, color, position, undefined, scale, light);
  const arc = (joint, radius, tube, z, start, length, color, light = false) => {
    art.part(joint, new THREE.TorusGeometry(radius, tube, 5, Math.ceil(length * 8), length),
      color, [0, 0, z], [0, 0, start], [1, 1, 1], light);
  };
  const stroke = (joint, from, to, color, radius = 0.016, light = true) =>
    art.spike(joint, from, to, radius, radius * 0.72, color, light, 4);

  art.joint('eye', 'body');
  lens('eye', obsidian, [0, 0, -0.08], [1.04, 1.08, 0.65]);
  lens('eye', slate, [0, 0, 0.28], [0.9, 0.95, 0.42]);
  lens('eye', 0x2b153d, [0, 0, 0.43], [0.73, 0.76, 0.31]);
  lens('eye', 0x6f28b9, [0, 0, 0.62], [0.52, 0.56, 0.18], true);
  lens('eye', 0xc97afa, [0, 0, 0.71], [0.39, 0.43, 0.113], true);
  arc('eye', 0.506, 0.021, 0.694, 0, full, lilac, true);
  arc('eye', 0.366, 0.013, 0.781, 0, full, white, true);
  for (let i = 0; i < 24; i++) {
    const a = i * full / 24;
    const bend = a + 0.055 * Math.sin(i * 2.1);
    stroke('eye', [Math.cos(a) * 0.498, Math.sin(a) * 0.498, 0.713],
      [Math.cos(bend) * 0.35, Math.sin(bend) * 0.376, 0.791], i % 3 ? violet : white);
  }
  art.joint('pupil', 'eye', [0, 0, 0.81]);
  art.panel('pupil', [[0, 0.46], [0.084, 0.25], [0.124, 0], [0.067, -0.23],
    [0, -0.44], [-0.077, -0.215], [-0.117, 0.02], [-0.076, 0.23]], 0.046, 0x160823, true);
  stroke('pupil', [-0.149, 0.196, 0.022], [-0.105, 0.317, 0.011], white, 0.021);

  // Broken obsidian brow plates: thin inlays sit inside the broad carved faces.
  art.joint('brow', 'eye', [0, 0, 0.43]);
  const outline = [[-0.08, -0.285], [0.14, -0.33], [0.254, -0.117], [0.246, 0.106],
    [0.11, 0.32], [-0.093, 0.284], [-0.15, 0.074], [-0.125, -0.09]];
  const segment = full / 8;
  for (let i = 0; i < 8; i++) {
    const a = i * segment;
    const plate = 'brow';
    const c = Math.cos(a);
    const s = Math.sin(a);
    const point = (x, y, z) => [c * (x + 0.8) - s * y, s * (x + 0.8) + c * y, z];
    art.panel(plate, outline.map(([x, y]) => [c * (x + 0.8) - s * y, s * (x + 0.8) + c * y]),
      0.22, i % 2 ? slate : obsidian);
    stroke(plate, point(0.123, -0.249, 0.115), point(0.207, -0.097, 0.115), cut, 0.024, false);
    stroke(plate, point(0.207, -0.097, 0.115), point(0.197, 0.126, 0.115), cut, 0.018, false);
    stroke(plate, point(-0.06, -0.16, 0.118), point(0.13, 0.018, 0.118), lilac);
    stroke(plate, point(0.13, 0.018, 0.118), point(-0.064, 0.161, 0.118), lilac);
    stroke(plate, point(-0.064, 0.161, 0.118), point(-0.017, 0.015, 0.118), cut, 0.018, false);
    if (!(i & 1)) {
      stroke(plate, point(0.023, -0.086, 0.118), point(0.028, 0.091, 0.118), lilac, 0.012);
    }
  }

  art.joint('inscription', 'body');
  arc('inscription', 0.645, 0.014, 0.635, 0, full, violet, true);
  for (let i = 0; i < 12; i++) {
    const a = i * full / 12;
    arc('inscription', 0.694, 0.012, 0.641, a - 0.13, 0.31, lilac, true);
    const p = (offset, radius) => [Math.cos(a + offset) * radius, Math.sin(a + offset) * radius, 0.647];
    stroke('inscription', p(-0.063, 0.665), p(0.03, 0.607), white, 0.011);
    stroke('inscription', p(0.03, 0.607), p(0.1, 0.664), lilac, 0.01);
  }
  art.joint('aura', 'body');
  lens('aura', 0x9c38f7, [0, 0, 0.06], [1.19, 1.19, 0.78], 'veil');
  arc('aura', 1.04, 0.104, 0.34, -0.93, 2.35, 0xa950ff, 'veil');
  arc('aura', 1.075, 0.094, 0.28, 2.13, 2.69, 0x874aff, 'veil');

  const link = new THREE.TorusGeometry(0.087, 0.021, 4, 9);
  const fragments = [];
  art.joint('axisNear', 'body');
  art.joint('axisFar', 'body');
  for (let i = 0; i < 6; i++) {
    const a = i * full / 6 + 0.26;
    const pivot = `orbitPivot${i}`;
    const shard = `orbitShard${i}`;
    const chain = `orbitChain${i}`;
    const reach = 1.31 + (i % 3) * 0.11;
    const z = i % 2 ? -0.26 : 0.16;
    art.joint(pivot, i % 2 ? 'axisFar' : 'axisNear');
    art.joint(shard, pivot, [reach, 0, z]);
    art.panel(shard, [[-0.23, -0.086], [-0.075, -0.204], [0.117, -0.142], [0.33, 0.048],
      [0.103, 0.224], [-0.095, 0.155]], 0.13, slate);
    art.part(shard, stone, obsidian, [-0.011, 0.011, -0.056], [0.46, i * 0.5, 0.22], [0.22, 0.18, 0.151]);
    stroke(shard, [-0.125, -0.084, 0.071], [0.03, 0.025, 0.071], violet, 0.022);
    stroke(shard, [0.03, 0.025, 0.071], [0.22, 0.051, 0.071], lilac, 0.018);
    stroke(shard, [0.03, 0.025, 0.071], [0.069, 0.14, 0.071], lilac, 0.014);
    art.joint(chain, shard, [-0.12, -0.088, 0]);
    for (let j = 0; j < 3; j++) {
      art.part(chain, link, j === 2 ? violet : cut, [-j * 0.121, -j * j * 0.027, j * 0.018],
        [j % 2 ? 1.35 : 0.15, 0, j * 0.29], [1.16, 0.74, 1], j === 2);
    }
    fragments.push({ a, pivot, shard, chain, reach });
  }

  art.joint('discharges', 'body', [0, 0, 0.25]);
  for (let i = 0; i < 5; i++) {
    const a = (i + 0.3) * full / 5;
    const p = (turn, radius, z) => [Math.cos(a + turn) * radius, Math.sin(a + turn) * radius, z];
    const middle = p(-0.16, 1.28, 0.06);
    const fork = p(0.15, 1.37, 0.16);
    stroke('discharges', p(0, 1.016, 0.25), middle, violet, 0.021);
    stroke('discharges', middle, fork, lilac, 0.018);
    stroke('discharges', fork, p(0.09, 1.57, -0.02), white, 0.012);
    stroke('discharges', fork, p(0.24, 1.49, 0.22), violet, 0.01);
  }

  return (joints, pose) => {
    const t = pose.time;
    const charge = Math.max(0, -pose.attack);
    const recoil = Math.max(0, pose.attack);
    const surge = Math.min(1, pose.pulse);
    joints.eye.position.z = 0.09 * charge - 0.16 * recoil;
    joints.pupil.scale.x = 1 - 0.57 * charge + 0.31 * recoil;
    joints.inscription.rotation.z = -t * 0.66;
    joints.inscription.position.z = 0.09 * charge - 0.16 * recoil;
    joints.aura.scale.setScalar(1 + 0.13 * Math.sin(t * 3.7) + 0.25 * surge);
    joints.axisNear.rotation.set(0.24 + 0.14 * Math.sin(t * 0.73), -0.23, t * 0.8);
    joints.axisFar.rotation.set(-0.45, 0.22 + 0.16 * Math.sin(t * 0.9), -t * 0.53);
    joints.discharges.rotation.z = t * 2.7;
    joints.discharges.visible = charge + surge > 0.32 || Math.sin(t * 4.4) > 0.8;
    joints.discharges.scale.setScalar(0.96 + 0.2 * surge + 0.05 * Math.sin(t * 51));
    for (const { a, pivot, shard, chain, reach } of fragments) {
      joints[pivot].rotation.z = a;
      joints[shard].position.x = reach + 0.09 * Math.sin(t * 2.1 + a) - 0.24 * charge + 0.37 * recoil;
      joints[shard].rotation.set(0.22 * Math.sin(t * 2.6 + a), 0.32 * Math.cos(t * 2.1 + a), 0.18 * Math.sin(t * 1.5 + a));
      joints[chain].rotation.set(0.42 * Math.cos(t * 3.3 + a), 0.16, -0.08 + 0.26 * Math.sin(t * 3.3 + a));
    }
  };
}

const VOID_EYE_TRACK = 0.62;
const VOID_EYE_LOCK = 0.95;
const VOID_EYE_FLASH = 0.24;
const VOID_EYE_RANGE = 21;
const VOID_EYE_WIDTH = 1.45;
const VOID_EYE_REPEL_RADIUS = 3.1;
const VOID_EYE_REPEL_TELL = 0.56;
const VOID_EYE_HOVER = 1.36;
const VOID_EYE_REPEL = { shove: 8.5, vertical: 2 };

const VOID_EYE = {
  hp: 24,
  speed: 3.15,
  radius: 0.6,
  flying: true,

  init(enemy) {
    const phase = (enemy.aggroSlot || 0) * 2.399963;
    enemy.anchorY = enemy.targetY;
    enemy.eye = {
      phase: 'drift', timer: 0, time: phase, target: null,
      rayCd: 0.9 + (Math.sin(phase) + 1) * 0.65, repelCd: 0, driftCd: 2.4,
      orbit: Math.sin(phase) < 0 ? -1 : 1, blockedCd: 0
    };
    enemy.targetY += VOID_EYE_HOVER;
  },

  move(enemy, target, dt, motion) {
    const eye = enemy.eye;
    if (eye.phase !== 'drift') {
      motion.navigate = false;
      motion.vx = motion.vz = 0;
      return;
    }
    const { distance, ux, uz, speed } = motion;
    if (distance > 10.5) return;
    motion.navigate = false;
    const radial = Math.max(-0.79, Math.min(0.37, (distance - 8.75) * 0.35));
    const sideways = eye.orbit * (0.5 + 0.17 * Math.sin(eye.time * 1.9));
    motion.vx = (ux * radial - uz * sideways) * speed;
    motion.vz = (uz * radial + ux * sideways) * speed;
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const eye = enemy.eye;
    eye.time += dt;
    eye.timer -= dt;
    eye.rayCd -= dt;
    eye.repelCd -= dt;
    eye.driftCd -= dt;
    eye.blockedCd -= dt;
    enemy.attackPose = 0;
    enemy.pulsePose = 0;

    const targetFloor = target.lastGroundY ?? target.y;
    const fixedRay = eye.phase === 'locked' || eye.phase === 'flash';
    if (!fixedRay && eye.phase !== 'repel') {
      const floor = Number.isFinite(groundY) && groundY > state.lavaY + 0.3 ? groundY : targetFloor;
      enemy.anchorY += (floor - enemy.anchorY) * Math.min(1, 4 * dt);
      const hover = enemy.anchorY + VOID_EYE_HOVER + Math.sin(eye.time * 2.65) * 0.21;
      enemy.y += (hover - enemy.y) * Math.min(1, 5 * dt);
      const aim = eye.target || target;
      const yaw = Math.atan2(aim.x - enemy.x, aim.z - enemy.z);
      enemy.facingYaw = eye.phase === 'track'
        ? yaw : (enemy.facingYaw ?? yaw) + angleDiff(yaw, enemy.facingYaw ?? yaw) * Math.min(1, 8 * dt);
      const pitch = Math.atan2(enemy.y - (aim.y + 0.95), Math.max(1, dist));
      enemy.pitch = Math.max(-0.24, Math.min(0.24, pitch));
      enemy.roll = eye.phase === 'drift' ? eye.orbit * 0.08 + Math.sin(eye.time * 2.1) * 0.055 : 0;
    }

    switch (eye.phase) {
      case 'drift':
        if (blocked && eye.blockedCd <= 0) {
          eye.orbit = -eye.orbit;
          eye.blockedCd = 0.45;
          if (eye.driftCd <= 0 && dist > 4.25 && dist < 14) {
            eye.driftCd = 4.8;
            const ux = (target.x - enemy.x) / dist, uz = (target.z - enemy.z) / dist;
            const side = eye.orbit * 2.4;
            const x = enemy.x + ux * 0.8 - uz * side, z = enemy.z + uz * 0.8 + ux * side;
            if (tryVoidMobBlink(enemy, x, z, VOID_EYE_HOVER)) {
              enemy.anchorY = enemy.groundY;
              enemy.pulsePose = 1;
              eye.phase = 'recoil';
              eye.timer = VOID_EYE_FLASH;
              return;
            }
          }
        }
        if (Math.abs(targetFloor - enemy.anchorY) > 2.25) return;
        if (dist <= 2.65 && eye.repelCd <= 0) {
          eye.phase = 'repel';
          eye.timer = VOID_EYE_REPEL_TELL;
          voidMobWarning(enemy.x, enemy.anchorY, enemy.z, VOID_EYE_REPEL_RADIUS, eye.timer);
        } else if (dist <= VOID_EYE_RANGE - 2 && eye.rayCd <= 0) {
          eye.phase = 'track';
          eye.timer = VOID_EYE_TRACK;
          eye.target = target;
          showVoidMobBeam(enemy, enemy.facingYaw, VOID_EYE_RANGE, 0.35, 0.08);
        }
        break;
      case 'track':
        enemy.attackPose = -0.35 - 0.26 * (1 - Math.max(0, eye.timer) / VOID_EYE_TRACK);
        enemy.pulsePose = 0.45;
        if (eye.timer > 0) {
          showVoidMobBeam(enemy, enemy.facingYaw, VOID_EYE_RANGE, 0.35, 0.08);
          break;
        }
        // Freeze the emitter, its elevation, and the aim; subsequent target changes cannot steer it.
        eye.target = null;
        eye.phase = 'locked';
        eye.timer = VOID_EYE_LOCK;
        showVoidMobBeam(enemy, enemy.facingYaw, VOID_EYE_RANGE, VOID_EYE_WIDTH, eye.timer);
        break;
      case 'locked':
        enemy.attackPose = -1 + 0.39 * Math.max(0, eye.timer) / VOID_EYE_LOCK;
        enemy.pulsePose = 0.85;
        if (eye.timer > 0) break;
        eye.phase = 'flash';
        eye.timer = VOID_EYE_FLASH;
        eye.rayCd = 3.1;
        enemy.attackPose = enemy.pulsePose = 1;
        showVoidMobBeam(enemy, enemy.facingYaw, VOID_EYE_RANGE, VOID_EYE_WIDTH, eye.timer, true);
        voidMobBeam(enemy, enemy.facingYaw, VOID_EYE_RANGE, VOID_EYE_WIDTH, 32);
        spawnSparkBurst(enemy.x, enemy.y, enemy.z, 12, 'void');
        break;
      case 'repel':
        enemy.attackPose = -1 + 0.75 * Math.max(0, eye.timer) / VOID_EYE_REPEL_TELL;
        enemy.pulsePose = 0.72;
        if (eye.timer > 0) break;
        voidMobPulse(enemy, enemy.x, enemy.anchorY, enemy.z, VOID_EYE_REPEL_RADIUS, 13, VOID_EYE_REPEL);
        spawnWaveRingEffect(enemy.x, enemy.anchorY, enemy.z, VOID_EYE_REPEL_RADIUS, 0xcd7cff);
        spawnSparkBurst(enemy.x, enemy.y, enemy.z, 18, 'void');
        eye.repelCd = 4.1;
        eye.rayCd = Math.max(0.7, eye.rayCd);
        eye.phase = 'recoil';
        eye.timer = VOID_EYE_FLASH;
        break;
      case 'flash':
      case 'recoil':
        enemy.attackPose = enemy.pulsePose = Math.max(0, eye.timer) / VOID_EYE_FLASH;
        if (eye.timer <= 0) eye.phase = 'drift';
        break;
    }
  },

  die(enemy) {
    const { x, y, z } = enemy;
    const offset = enemy.eye.time;
    // The broken orbit discharges into the core; the core ruptures into a wider violet wave.
    for (let i = 0; i < 5; i++) {
      const a = offset + i * Math.PI * 0.4;
      spawnGlobalBolt(x + 0.93 * Math.cos(a), y + 0.52 * Math.sin(a * 2), z + 0.93 * Math.sin(a),
        x, y, z, 0.11, 5, i % 2 ? 0xe6bdff : 0xa65bff);
    }
    spawnVoidLandingRing(x, y - 0.23, z);
    spawnWaveRingEffect(x, y - 0.3, z, 2.7, 0xb96aff);
    spawnSparkBurst(x, y, z, 35, 'void');
  }
};
