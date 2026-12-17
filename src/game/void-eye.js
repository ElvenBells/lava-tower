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

  // Вспыхивающее ядро зрачка для пика наведения и Импульса отторжения
  art.joint('coreFlash', 'eye', [0, 0, 0.72]);
  lens('coreFlash', white, [0, 0, 0], [0.34, 0.34, 0.2], true);
  lens('coreFlash', lilac, [0, 0, 0.02], [0.56, 0.56, 0.26], 'veil');

  // Резные обсидиановые пластины внешнего кольца с рунами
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

  // Гироскопическое наклонное орбитальное кольцо (вращается в противофазе внешнему руническому кольцу)
  art.joint('gyroRing', 'body');
  art.part('gyroRing', new THREE.TorusGeometry(1.24, 0.055, 6, 28), slate, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  art.part('gyroRing', new THREE.TorusGeometry(1.24, 0.018, 5, 28), lilac, [0, 0.032, 0], [Math.PI / 2, 0, 0], [1, 1, 1], true);
  for (let i = 0; i < 8; i++) {
    const a = i * full / 8;
    art.part('gyroRing', stone, i % 2 ? cut : obsidian,
      [Math.cos(a) * 1.24, 0, Math.sin(a) * 1.24], [0, -a, 0.3], [0.09, 0.075, 0.075], false);
  }

  // Струящиеся тёмные щупальца-нити снизу под Оком
  const tendrils = [];
  for (let i = 0; i < 5; i++) {
    const name = `tendril${i}`;
    const spread = (i - 2) * 0.22;
    const len = 0.62 + (i % 2 === 0 ? 0.22 : 0.05) + (i === 2 ? 0.14 : 0);
    art.joint(name, 'body', [spread, -0.92, -0.06 + (i % 2) * 0.08]);
    art.spike(name, [0, 0, 0], [spread * 0.25, -len * 0.55, -0.08], 0.055, 0.028, obsidian, false, 5);
    art.spike(name, [spread * 0.25, -len * 0.55, -0.08], [spread * 0.15, -len, -0.18], 0.028, 0.008, violet, true, 4);
    tendrils.push({ name, phase: i * 1.27, spread });
  }

  // Полупрозрачный фазовый вихрь вокруг Ока (раскрывается при Фазовом дрейфе)
  art.joint('driftSwirl', 'body', [0, -0.14, 0]);
  art.part('driftSwirl', new THREE.TorusGeometry(1.52, 0.12, 6, 30, Math.PI * 1.55),
    0x9b55ff, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 0.35], 'veil');
  art.part('driftSwirl', new THREE.TorusGeometry(1.34, 0.05, 5, 28, Math.PI * 1.35),
    white, [0, 0.04, 0], [Math.PI / 2, 0, 1.8], [1, 1, 0.4], 'veil');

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
    const drift = Math.max(0, pose.jump || 0);
    const repelCharge = Math.max(0, -(pose.jump || 0));
    const spinBoost = 1 + drift * 2.4 + charge * 1.9 + repelCharge * 2.2;

    // Вибрация корпуса на пике зарядки луча или Импульса отторжения
    const jitter = (charge > 0.55 || repelCharge > 0.2)
      ? Math.sin(t * 62) * 0.035 * Math.max(charge, repelCharge) : 0;
    joints.eye.position.set(jitter, 0, 0.11 * charge - 0.18 * recoil);
    joints.pupil.scale.set(
      1 - 0.58 * charge - 0.35 * repelCharge + 0.34 * recoil,
      1 - 0.12 * charge + 0.24 * recoil,
      1
    );

    // Вспыхивающее ядро зрачка
    const flashAmount = Math.max(0, charge - 0.45) * 1.4 + repelCharge * 1.25 + recoil * 1.35;
    joints.coreFlash.visible = flashAmount > 0.08;
    if (joints.coreFlash.visible) {
      joints.coreFlash.scale.setScalar(0.55 + flashAmount * 0.95 + Math.sin(t * 48) * 0.08);
    }

    // Гироскопическое вращение внешнего рунического кольца и экваториальной орбитали
    joints.inscription.rotation.z = -t * (0.72 * spinBoost);
    joints.inscription.position.z = 0.09 * charge - 0.16 * recoil;
    joints.brow.rotation.z = t * (0.28 + drift * 0.9 + charge * 0.6);
    joints.gyroRing.rotation.set(
      0.28 * (1 - charge * 0.7) + 0.16 * Math.sin(t * 1.15),
      t * (1.25 * spinBoost),
      -0.22 + 0.12 * Math.cos(t * 0.9) + drift * 0.35
    );
    joints.gyroRing.scale.setScalar(1 - 0.14 * repelCharge + 0.22 * recoil + 0.08 * drift);

    // Струящиеся пустотные щупальца снизу
    for (const { name, phase, spread } of tendrils) {
      joints[name].rotation.set(
        0.18 + drift * 0.62 + 0.18 * Math.sin(t * 3.1 + phase) - 0.28 * recoil,
        0,
        spread * 0.45 + 0.2 * Math.cos(t * 2.4 + phase)
      );
    }

    // Полупрозрачный фазовый вихрь при Фазовом дрейфе
    joints.driftSwirl.visible = drift > 0.05;
    if (joints.driftSwirl.visible) {
      joints.driftSwirl.rotation.set(0.18 * drift, t * 7.8, -0.14 * drift);
      joints.driftSwirl.scale.setScalar(0.78 + drift * 0.48);
    }

    joints.aura.scale.setScalar(1 + 0.13 * Math.sin(t * 3.7) + 0.28 * surge + 0.16 * drift);
    joints.axisNear.rotation.set(0.24 + 0.14 * Math.sin(t * 0.73), -0.23, t * 0.85 * spinBoost);
    joints.axisFar.rotation.set(-0.45, 0.22 + 0.16 * Math.sin(t * 0.9), -t * 0.58 * spinBoost);
    joints.discharges.rotation.z = t * (3.1 + charge * 4.5 + repelCharge * 5.0);
    joints.discharges.visible = charge + surge + repelCharge > 0.26 || drift > 0.3 || Math.sin(t * 5.2) > 0.74;
    joints.discharges.scale.setScalar(0.96 + 0.26 * surge + 0.24 * repelCharge + 0.07 * Math.sin(t * 54));

    for (const { a, pivot, shard, chain, reach } of fragments) {
      joints[pivot].rotation.z = a;
      joints[shard].position.x = reach + 0.09 * Math.sin(t * 2.1 + a) - 0.26 * charge - 0.34 * repelCharge + 0.44 * recoil;
      joints[shard].rotation.set(0.22 * Math.sin(t * 2.6 + a), 0.32 * Math.cos(t * 2.1 + a), 0.18 * Math.sin(t * 1.5 + a));
      joints[chain].rotation.set(0.42 * Math.cos(t * 3.3 + a) + drift * 0.45, 0.16, -0.08 + 0.26 * Math.sin(t * 3.3 + a));
    }
  };
}

const VOID_EYE_TRACK = 0.68;
const VOID_EYE_LOCK = 0.78;
const VOID_EYE_FLASH = 0.3;
const VOID_EYE_DRIFT_DUR = 0.62;
const VOID_EYE_RANGE = 21;
const VOID_EYE_WIDTH = 1.45;
const VOID_EYE_VORTEX_RADIUS = 2.15;
const VOID_EYE_REPEL_RADIUS = 3.6;
const VOID_EYE_REPEL_TELL = 0.56;
const VOID_EYE_HOVER = 1.48;
function getVoidEyeHover(enemy) {
  const scale = (typeof getMobModelScale === 'function' ? getMobModelScale('void', 'r') : 0.63) * (enemy?.eliteScale || 1);
  return Math.max(VOID_EYE_HOVER, 1.85 * scale + 0.38);
}
const VOID_EYE_REPEL = { shove: 10.5, vertical: 2.3 };

const VOID_EYE = {
  hp: 24,
  speed: 3.15,
  radius: 0.6,
  flying: true,

  spawnOffsetY(enemy) {
    return getVoidEyeHover(enemy);
  },
  init(enemy) {
    const phase = (enemy.aggroSlot || 0) * 2.399963;
    enemy.anchorY = enemy.targetY;
    enemy.eye = {
      phase: 'drift', timer: 0, time: phase, target: null,
      rayCd: 1.0 + (Math.sin(phase) + 1) * 0.6, repelCd: 0,
      driftCd: 2.2 + (Math.cos(phase) + 1) * 0.7,
      orbit: Math.sin(phase) < 0 ? -1 : 1, blockedCd: 0,
      aimX: enemy.x, aimY: enemy.targetY, aimZ: enemy.z,
      sparkAccum: 0, driftVx: 0, driftVz: 0
    };
    enemy.targetY += getVoidEyeHover(enemy);
  },

  move(enemy, target, dt, motion) {
    const eye = enemy.eye;
    if (eye.phase === 'phaseDrift') {
      motion.navigate = false;
      const k = Math.sin(Math.min(1, Math.max(0, 1 - eye.timer / VOID_EYE_DRIFT_DUR)) * Math.PI);
      const boost = 0.85 + 1.65 * k;
      motion.vx = eye.driftVx * boost;
      motion.vz = eye.driftVz * boost;
      return;
    }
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
    enemy.jumpPose = 0;

    const targetFloor = target.lastGroundY ?? target.y;
    const fixedRay = eye.phase === 'locked' || eye.phase === 'flash';
    if (!fixedRay && eye.phase !== 'repel') {
      const floor = Number.isFinite(groundY) && groundY > state.lavaY + 0.3 ? groundY : targetFloor;
      enemy.anchorY += (floor - enemy.anchorY) * Math.min(1, 4 * dt);
      const hover = enemy.anchorY + getVoidEyeHover(enemy) + Math.sin(eye.time * 2.5) * 0.22;
      enemy.y += (hover - enemy.y) * Math.min(1, 5 * dt);
      const aim = eye.target || target;
      const yaw = Math.atan2(aim.x - enemy.x, aim.z - enemy.z);
      enemy.facingYaw = eye.phase === 'track'
        ? yaw : (enemy.facingYaw ?? yaw) + angleDiff(yaw, enemy.facingYaw ?? yaw) * Math.min(1, 8 * dt);
      const pitch = Math.atan2(enemy.y - (aim.y + 0.85), Math.max(1, dist));
      enemy.pitch = Math.max(-0.34, Math.min(0.34, pitch));
      if (eye.phase === 'phaseDrift') {
        enemy.roll = eye.orbit * 0.34;
      } else {
        enemy.roll = eye.phase === 'drift' ? eye.orbit * 0.09 + Math.sin(eye.time * 2.1) * 0.055 : 0;
      }
    }

    switch (eye.phase) {
      case 'drift':
        if (blocked && eye.blockedCd <= 0) {
          eye.orbit = -eye.orbit;
          eye.blockedCd = 0.45;
          if (eye.driftCd <= 0 && dist > 4.25 && dist < 14) {
            eye.driftCd = 4.6;
            const ux = (target.x - enemy.x) / dist, uz = (target.z - enemy.z) / dist;
            const side = eye.orbit * 2.4;
            const x = enemy.x + ux * 0.8 - uz * side, z = enemy.z + uz * 0.8 + ux * side;
            if (tryVoidMobBlink(enemy, x, z, getVoidEyeHover(enemy))) {
              enemy.anchorY = enemy.groundY;
              enemy.pulsePose = 1;
              eye.phase = 'recoil';
              eye.timer = VOID_EYE_FLASH;
              return;
            }
          }
        }
        if (Math.abs(targetFloor - enemy.anchorY) > 2.25) return;
        // Приоритет 1: Импульс отторжения при сближении
        if (dist <= 3.05 && eye.repelCd <= 0) {
          eye.phase = 'repel';
          eye.timer = VOID_EYE_REPEL_TELL;
          eye.sparkAccum = 0;
          voidMobWarning(enemy.x, enemy.anchorY, enemy.z, VOID_EYE_REPEL_RADIUS, eye.timer);
        // Приоритет 2: Фазовый дрейф с кольцом вихря вокруг Ока
        } else if (dist > 3.6 && dist < 14.5 && eye.driftCd <= 0) {
          eye.phase = 'phaseDrift';
          eye.timer = VOID_EYE_DRIFT_DUR;
          eye.driftCd = 3.8 + Math.random() * 1.2;
          eye.orbit = Math.random() < 0.5 ? -eye.orbit : eye.orbit;
          const ux = (target.x - enemy.x) / Math.max(0.1, dist);
          const uz = (target.z - enemy.z) / Math.max(0.1, dist);
          const radial = dist > 9.5 ? 0.32 : dist < 5.5 ? -0.38 : 0.05;
          eye.driftVx = (ux * radial - uz * eye.orbit * 0.96) * VOID_EYE.speed;
          eye.driftVz = (uz * radial + ux * eye.orbit * 0.96) * VOID_EYE.speed;
          spawnWaveRingEffect(enemy.x, enemy.y - 0.15, enemy.z, 1.35, 0xb86eff);
        // Приоритет 3: Прицеливание — луч наведения
        } else if (dist <= VOID_EYE_RANGE - 2 && eye.rayCd <= 0) {
          eye.phase = 'track';
          eye.timer = VOID_EYE_TRACK;
          eye.target = target;
          eye.sparkAccum = 0;
          eye.aimX = target.x;
          eye.aimY = targetFloor;
          eye.aimZ = target.z;
          showVoidMobAimBeam(enemy, eye.aimX, eye.aimY, eye.aimZ, 0.36, 0.1, false);
        }
        break;

      case 'phaseDrift': {
        const k = Math.sin(Math.min(1, Math.max(0, 1 - eye.timer / VOID_EYE_DRIFT_DUR)) * Math.PI);
        enemy.jumpPose = k;
        enemy.pulsePose = 0.55 * k;
        eye.sparkAccum += dt * 14;
        if (eye.sparkAccum >= 1) {
          eye.sparkAccum -= 1;
          spawnSparkBurst(enemy.x, enemy.y - 0.1, enemy.z, 2, 'void');
        }
        if (blocked || eye.timer <= 0) {
          eye.phase = 'drift';
        }
        break;
      }

      case 'track': {
        const prog = 1 - Math.max(0, eye.timer) / VOID_EYE_TRACK;
        enemy.attackPose = -0.32 - 0.34 * prog;
        enemy.pulsePose = 0.48 + 0.22 * prog;
        const aim = eye.target || target;
        const aimFloor = aim.lastGroundY ?? aim.y;
        const follow = Math.min(1, 10 * dt);
        eye.aimX += (aim.x - eye.aimX) * follow;
        eye.aimY += (aimFloor - eye.aimY) * follow;
        eye.aimZ += (aim.z - eye.aimZ) * follow;
        enemy.facingYaw = Math.atan2(eye.aimX - enemy.x, eye.aimZ - enemy.z);
        enemy.pitch = Math.max(-0.42, Math.min(0.42,
          Math.atan2(enemy.y - (eye.aimY + 0.25), Math.max(1, Math.hypot(eye.aimX - enemy.x, eye.aimZ - enemy.z)))));

        eye.sparkAccum += dt * 16;
        if (eye.sparkAccum >= 1) {
          eye.sparkAccum -= 1;
          spawnSparkBurst(eye.aimX, eye.aimY + 0.08, eye.aimZ, 3, 'void');
        }
        if (eye.timer > 0) {
          showVoidMobAimBeam(enemy, eye.aimX, eye.aimY, eye.aimZ, 0.36, 0.09, false);
          break;
        }
        // Фиксация точки удара перед выстрелом
        eye.target = null;
        eye.phase = 'locked';
        eye.timer = VOID_EYE_LOCK;
        eye.sparkAccum = 0;
        showVoidMobAimBeam(enemy, eye.aimX, eye.aimY, eye.aimZ, 0.56, eye.timer, false);
        break;
      }

      case 'locked': {
        const rem = Math.max(0, eye.timer) / VOID_EYE_LOCK;
        enemy.attackPose = -1 + 0.34 * rem;
        enemy.pulsePose = 0.88 + 0.12 * (1 - rem);
        eye.sparkAccum += dt * 12;
        if (eye.sparkAccum >= 1) {
          eye.sparkAccum -= 1;
          const a = Math.random() * Math.PI * 2;
          spawnGlobalBolt(
            enemy.x + Math.cos(a) * 0.85, enemy.y + Math.sin(a * 2) * 0.4, enemy.z + Math.sin(a) * 0.85,
            enemy.x, enemy.y, enemy.z, 0.08, 4, 0xe8c0ff
          );
        }
        if (eye.timer > 0) break;

        // Выстрел мощным пустотным лучом + вихрь разлома в точке попадания!
        eye.phase = 'flash';
        eye.timer = VOID_EYE_FLASH;
        eye.rayCd = 3.1;
        enemy.attackPose = enemy.pulsePose = 1;
        showVoidMobAimBeam(enemy, eye.aimX, eye.aimY, eye.aimZ, VOID_EYE_WIDTH, eye.timer, true);
        // Спиральные разряды молний вдоль боевого луча
        for (let b = 0; b < 3; b++) {
          const jitter = 0.22;
          spawnGlobalBolt(
            enemy.x + (Math.random() - 0.5) * jitter,
            enemy.y + (Math.random() - 0.5) * jitter,
            enemy.z + (Math.random() - 0.5) * jitter,
            eye.aimX + (Math.random() - 0.5) * 0.55,
            eye.aimY + 0.25,
            eye.aimZ + (Math.random() - 0.5) * 0.55,
            0.22, 6, b === 0 ? 0xffffff : 0xc46eff
          );
        }
        const beamDist = Math.max(2, Math.hypot(eye.aimX - enemy.x, eye.aimZ - enemy.z) + 1.2);
        voidMobBeam(enemy, enemy.facingYaw, Math.min(VOID_EYE_RANGE, beamDist), VOID_EYE_WIDTH, 30);
        // Вихрь разлома в точке удара
        voidMobPulse(enemy, eye.aimX, eye.aimY, eye.aimZ, VOID_EYE_VORTEX_RADIUS, 16, { lift: 0.45, vertical: 2.4 });
        spawnVoidVortex(eye.aimX, eye.aimY, eye.aimZ, VOID_EYE_VORTEX_RADIUS, 0.95);
        spawnWaveRingEffect(eye.aimX, eye.aimY + 0.08, eye.aimZ, VOID_EYE_VORTEX_RADIUS, 0xc770ff);
        spawnSparkBurst(eye.aimX, eye.aimY + 0.25, eye.aimZ, 20, 'void');
        spawnSparkBurst(enemy.x, enemy.y, enemy.z, 12, 'void');
        break;
      }

      case 'repel': {
        const rem = Math.max(0, eye.timer) / VOID_EYE_REPEL_TELL;
        enemy.attackPose = -1 + 0.72 * rem;
        enemy.jumpPose = -(1 - rem);
        enemy.pulsePose = 0.78 + 0.22 * (1 - rem);
        eye.sparkAccum += dt * 14;
        if (eye.sparkAccum >= 1) {
          eye.sparkAccum -= 1;
          const a = Math.random() * Math.PI * 2;
          spawnGlobalBolt(
            enemy.x + Math.cos(a) * 1.1, enemy.y + (Math.random() - 0.5) * 0.6, enemy.z + Math.sin(a) * 1.1,
            enemy.x, enemy.y, enemy.z, 0.09, 4, 0xf2c8ff
          );
        }
        if (eye.timer > 0) break;

        // Импульс отторжения: сферическая ударная волна + радиальные молнии + отбрасывание
        voidMobPulse(enemy, enemy.x, enemy.anchorY, enemy.z, VOID_EYE_REPEL_RADIUS, 14, VOID_EYE_REPEL);
        spawnVoidShockSphere(enemy.x, enemy.y, enemy.z, VOID_EYE_REPEL_RADIUS, 0.44);
        spawnWaveRingEffect(enemy.x, enemy.anchorY + 0.06, enemy.z, VOID_EYE_REPEL_RADIUS, 0xd888ff);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + eye.time * 0.5;
          spawnGlobalBolt(
            enemy.x, enemy.y, enemy.z,
            enemy.x + Math.cos(a) * VOID_EYE_REPEL_RADIUS * 0.95,
            enemy.y + Math.sin(i * 1.7) * 0.55,
            enemy.z + Math.sin(a) * VOID_EYE_REPEL_RADIUS * 0.95,
            0.18, 5, i % 2 ? 0xffffff : 0xc068ff
          );
        }
        spawnSparkBurst(enemy.x, enemy.y, enemy.z, 28, 'void');
        eye.repelCd = 4.1;
        eye.rayCd = Math.max(0.7, eye.rayCd);
        eye.phase = 'recoil';
        eye.timer = VOID_EYE_FLASH;
        break;
      }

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
    for (let i = 0; i < 5; i++) {
      const a = offset + i * Math.PI * 0.4;
      spawnGlobalBolt(x + 0.93 * Math.cos(a), y + 0.52 * Math.sin(a * 2), z + 0.93 * Math.sin(a),
        x, y, z, 0.11, 5, i % 2 ? 0xe6bdff : 0xa65bff);
    }
    spawnVoidShockSphere(x, y, z, 2.4, 0.36);
    spawnVoidLandingRing(x, y - 0.23, z);
    spawnWaveRingEffect(x, y - 0.3, z, 2.7, 0xb96aff);
    spawnSparkBurst(x, y, z, 35, 'void');
  }
};
