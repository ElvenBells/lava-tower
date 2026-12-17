function buildIceMote(art) {
  const snow = 0xe4faff;
  const frost = 0x9fe2f7;
  const ice = 0x5aaad6;
  const blue = 0x2f6ba8;
  const deep = 0x1d3b61;
  const cyan = 0x72f4ff;
  const core = 0xeaffff;
  const gemGeo = new THREE.OctahedronGeometry(1);
  const stoneGeo = new THREE.IcosahedronGeometry(1, 0);
  const dustGeo = new THREE.TetrahedronGeometry(1);

  const gem = (node, pos, scale, color, rot, glow = false) =>
    art.part(node, gemGeo, color, pos, rot, scale, glow);

  // Хрустальный гранёный корпус и пульсирующее ледяное ядро
  art.part('body', stoneGeo, blue, [0, 0.04, -0.05], [0.1, 0.35, 0], [0.34, 0.56, 0.28]);
  gem('body', [0, 0.05, 0.14], [0.27, 0.42, 0.22], frost);
  gem('body', [0, 0.42, 0.06], [0.22, 0.28, 0.22], snow, [0.12, 0.25, 0]);
  gem('body', [0, 0.01, 0.30], [0.17, 0.24, 0.12], cyan, undefined, true);
  gem('body', [0, 0.01, 0.38], [0.09, 0.14, 0.07], core, undefined, true);
  // Нижняя сосулька корпуса
  art.spike('body', [0, -0.34, 0.0], [0, -0.92, 0.04], 0.21, 0.07, ice, false, 4);
  art.spike('body', [0, -0.82, 0.04], [0.03, -1.24, -0.02], 0.09, 0, frost, false, 4);

  // Крылья-пластины из вечного льда, инеевые усики и шипы
  for (const s of [-1, 1]) {
    const wing = s < 0 ? 'leftWing' : 'rightWing';
    art.joint(wing, 'body', [s * 0.08, 0.04, -0.04]);
    const p = (x, y, z) => [s * x, y, z];

    // Верхнее крупное ледяное крыло-пластина
    addIceShard(
      art, wing,
      [p(0.14, 0.18, 0.02), p(0.62, 0.78, -0.10), p(1.88, 1.56, -0.26),
        p(1.52, 0.64, -0.20), p(0.84, 0.16, -0.11), p(0.28, -0.08, 0)],
      p(0.98, 0.64, 0.12), p(0.94, 0.66, -0.28),
      [ice, snow, frost, ice, blue, frost], blue
    );
    // Светящаяся морозная прожилка верхнего крыла
    art.spike(wing, p(0.28, 0.22, 0.06), p(1.66, 1.36, -0.16), 0.045, 0.008, cyan, true, 3);
    gem(wing, p(1.12, 0.72, 0.05), [0.085, 0.46, 0.06], snow, [0.10, 0, -s * 0.92]);

    // Нижнее острое крыло-пластина
    addIceShard(
      art, wing,
      [p(0.16, -0.04, -0.04), p(0.78, -0.10, -0.10), p(1.54, -0.32, -0.26),
        p(1.16, -0.62, -0.17), p(0.64, -0.48, -0.06), p(0.24, -0.26, 0)],
      p(0.72, -0.30, 0.09), p(0.76, -0.32, -0.21),
      [frost, snow, ice, frost, blue, deep], deep
    );
    art.spike(wing, p(0.30, -0.14, 0.03), p(1.36, -0.34, -0.18), 0.032, 0.006, frost, true, 3);

    // Инеевые усики (ветвящиеся)
    const elbow = p(0.17, 0.68, 0.12);
    art.spike('body', p(0.10, 0.46, 0.14), elbow, 0.046, 0.024, frost, false, 4);
    art.spike('body', elbow, p(0.32, 0.96, 0.02), 0.024, 0, snow, true, 3);
    art.spike('body', elbow, p(0.08, 0.84, 0.18), 0.018, 0, cyan, true, 3);

    // Боковые инеевые шипы и парящие осколки
    art.spike('body', p(0.28, 0.02, 0.10), p(0.38, -0.38, 0.16), 0.072, 0, snow, false, 4);
    gem('body', p(0.46, -0.54, -0.08), [0.07, 0.16, 0.06], frost, [0.2, 0, s * 0.35]);
    gem('body', p(0.10, 0.36, 0.31), [0.055, 0.036, 0.022], deep, [0, 0, s * 0.18]);
    gem('body', p(0.10, 0.365, 0.33), [0.036, 0.022, 0.014], cyan, [0, 0, s * 0.18], true);
  }

  // Шлейф ледяной пыли, запечённый в инстанс роя
  art.part('body', dustGeo, frost, [0.05, -0.26, -0.46], [0.3, 0.2, 0.7], [0.22, 0.14, 0.48]);
  art.part('body', dustGeo, snow, [-0.14, -0.16, -0.74], [-0.2, -0.3, 0.1], [0.11, 0.10, 0.32]);
  gem('body', [0.16, -0.38, -0.92], [0.06, 0.08, 0.14], cyan, [0.35, -0.15, 0], true);
}

const ICE_MOTE_HOVER = 1.05;
const ICE_MOTE_DIVE_TELL = 0.46;
const ICE_MOTE_DIVE_TIME = 0.34;
const ICE_MOTE_DIVE_SPEED = 13.5;
const ICE_MOTE_DASH_TIME = 0.32;
const ICE_MOTE_DASH_SPEED = 11.2;
const ICE_MOTE_TOUCH = { slow: 1.55, vertical: 1.4 };

const ICE_MOTE = {
  hp: 10,
  speed: 4.35,
  radius: 0.46,
  flying: true,

  spawnOffsetY() {
    return ICE_MOTE_HOVER;
  },
  init(enemy) {
    const seed = ((enemy.aggroSlot || 1) * 0.61803398875 % 1) * Math.PI * 2;
    enemy.moteSeed = seed;
    enemy.motePhase = 'hover';
    enemy.motePhaseTime = 0;
    enemy.moteDashCd = 1.6 + 0.45 * seed;
    enemy.moteDiveCd = 2.2 + 0.52 * seed;
    enemy.moteTrailCd = 0;
    enemy.moteHitDone = false;
    enemy.moteBlocked = false;
    enemy.moteDirX = 0;
    enemy.moteDirZ = 1;
    enemy.targetY += ICE_MOTE_HOVER;
  },

  move(enemy, target, dt, motion) {
    const phase = enemy.motePhase;
    if (phase === 'dive-tell' || phase === 'recover') {
      motion.navigate = false;
      motion.vx = motion.vz = 0;
      return;
    }
    if (phase === 'dive') {
      motion.navigate = false;
      motion.vx = enemy.moteDirX * ICE_MOTE_DIVE_SPEED;
      motion.vz = enemy.moteDirZ * ICE_MOTE_DIVE_SPEED;
      return;
    }
    if (phase === 'dash') {
      motion.navigate = false;
      motion.vx = enemy.moteDirX * ICE_MOTE_DASH_SPEED;
      motion.vz = enemy.moteDirZ * ICE_MOTE_DASH_SPEED;
      return;
    }

    enemy.moteFromX = enemy.x;
    enemy.moteFromZ = enemy.z;
    if (enemy.moteBlocked || Math.abs(enemy.y - target.y - ICE_MOTE_HOVER) > 2.0) return;

    // 1. Трепещущее парение + 4. Стайный вихрь вокруг цели
    const time = state.elapsedTime;
    const swirl = Math.sin(time * 4.8 + enemy.moteSeed);
    const orbit = motion.distance < 5.4;
    const targetRadius = 2.55 + 0.65 * Math.cos(time * 2.2 + enemy.moteSeed);
    const inward = orbit ? Math.max(-0.55, Math.min(1, 0.78 * (motion.distance - targetRadius))) : 0.92;
    const tangent = orbit ? 0.76 + 0.2 * swirl : 0.25 * swirl;
    if (orbit && motion.ux === 0 && motion.uz === 0) {
      motion.vx = motion.speed * Math.sin(enemy.moteSeed) * 0.8;
      motion.vz = motion.speed * Math.cos(enemy.moteSeed) * 0.8;
    } else {
      motion.vx = motion.speed * (motion.ux * inward + motion.uz * tangent);
      motion.vz = motion.speed * (motion.uz * inward - motion.ux * tangent);
    }
    motion.navigate = !orbit;
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const phase = enemy.motePhase;
    enemy.motePhaseTime += dt;
    enemy.moteDashCd -= dt;
    enemy.moteDiveCd -= dt;
    enemy.moteTrailCd -= dt;
    enemy.moteBlocked = blocked;

    const floor = groundY > state.lavaY + 0.05 ? groundY : Math.max(state.lavaY, target.lastGroundY ?? target.y);
    const beat = state.elapsedTime * 6.4 + enemy.moteSeed;
    const flutter = Math.sin(beat);

    if (phase === 'hover') {
      const hoverY = floor + ICE_MOTE_HOVER + 0.22 * flutter;
      enemy.y += (hoverY - enemy.y) * Math.min(1, dt * 6.5);
      const movedX = enemy.x - (enemy.moteFromX ?? enemy.x);
      const movedZ = enemy.z - (enemy.moteFromZ ?? enemy.z);
      enemy.facingYaw = movedX || movedZ
        ? Math.atan2(movedX, movedZ)
        : Math.atan2(target.x - enemy.x, target.z - enemy.z);
      enemy.roll = 0.14 + 0.26 * flutter;
      enemy.pitch = 0.14 * Math.cos(beat);
      enemy.scaleXZ = 1;
      enemy.scaleY = 1;
      enemy.pulsePose = 0.15 + 0.15 * Math.abs(flutter);

      if (Math.abs(enemy.y - target.y - ICE_MOTE_HOVER) > 1.8) return;

      // Инеевое пикирование (приоритетно на средней/ближней дистанции)
      if (enemy.moteDiveCd <= 0 && dist > 1.6 && dist < 6.4) {
        const inv = 1 / Math.max(0.001, dist);
        enemy.moteDirX = (target.x - enemy.x) * inv;
        enemy.moteDirZ = (target.z - enemy.z) * inv;
        enemy.facingYaw = Math.atan2(enemy.moteDirX, enemy.moteDirZ);
        enemy.motePhase = 'dive-tell';
        enemy.motePhaseTime = 0;
        enemy.moteHitDone = false;
        enemy.moteDiveCd = 3.2 + 0.35 * enemy.moteSeed;
        const markY = getGroundHeightAt(target.x, target.y, target.z);
        if (markY > state.lavaY + 0.1) {
          iceMobWarning(target.x, markY, target.z, 1.35, ICE_MOTE_DIVE_TELL + 0.12);
        }
        return;
      }

      // Резкий рывок с обмораживающим шлейфом стужи
      if (enemy.moteDashCd <= 0 && dist > 1.8 && dist < 8.5) {
        const inv = 1 / Math.max(0.001, dist);
        const ux = (target.x - enemy.x) * inv;
        const uz = (target.z - enemy.z) * inv;
        const side = Math.sin(enemy.moteSeed + state.elapsedTime * 1.9) < 0 ? -1 : 1;
        const dx = ux * 0.55 + uz * side * 0.84;
        const dz = uz * 0.55 - ux * side * 0.84;
        const len = Math.hypot(dx, dz) || 1;
        enemy.moteDirX = dx / len;
        enemy.moteDirZ = dz / len;
        enemy.facingYaw = Math.atan2(enemy.moteDirX, enemy.moteDirZ);
        enemy.motePhase = 'dash';
        enemy.motePhaseTime = 0;
        enemy.moteTrailCd = 0;
        enemy.moteDashCd = 3.4 + 0.4 * enemy.moteSeed;
        spawnSparkBurst(enemy.x, enemy.y, enemy.z, 6, 'steam');
        return;
      }
      return;
    }

    const elapsed = enemy.motePhaseTime;
    if (phase === 'dash') {
      enemy.y += (floor + ICE_MOTE_HOVER * 0.86 - enemy.y) * Math.min(1, dt * 8);
      enemy.pitch = 0.42;
      enemy.roll = 0.38 * Math.sign(Math.sin(enemy.moteSeed));
      enemy.scaleXZ = 0.86;
      enemy.scaleY = 1.24;
      enemy.pulsePose = 0.75;
      if (enemy.moteTrailCd <= 0) {
        enemy.moteTrailCd = 0.14;
        spawnIcePatch(enemy.x, floor, enemy.z, 1.05, 3.2, 'frost');
        spawnSparkBurst(enemy.x, enemy.y - 0.15, enemy.z, 2, 'steam');
      }
      if (elapsed >= ICE_MOTE_DASH_TIME || blocked) {
        enemy.motePhase = 'recover';
        enemy.motePhaseTime = 0;
      }
      return;
    }

    if (phase === 'dive-tell') {
      const charge = Math.min(1, elapsed / ICE_MOTE_DIVE_TELL);
      enemy.y += (floor + ICE_MOTE_HOVER + 0.55 * charge - enemy.y) * Math.min(1, dt * 9);
      enemy.pitch = -0.35 * charge;
      enemy.roll *= Math.max(0, 1 - dt * 10);
      enemy.scaleXZ = 1 + 0.22 * charge;
      enemy.scaleY = 1 - 0.15 * charge;
      enemy.pulsePose = 0.4 + 0.8 * charge;
      if (charge >= 1) {
        enemy.motePhase = 'dive';
        enemy.motePhaseTime = 0;
        spawnSparkBurst(enemy.x, enemy.y, enemy.z, 7, 'steam');
      }
      return;
    }

    if (phase === 'dive') {
      const t = Math.min(1, elapsed / ICE_MOTE_DIVE_TIME);
      const diveY = floor + lerp(ICE_MOTE_HOVER + 0.5, 0.48, t);
      enemy.y += (diveY - enemy.y) * Math.min(1, dt * 14);
      enemy.pitch = 0.68;
      enemy.roll = 0;
      enemy.scaleXZ = 0.78;
      enemy.scaleY = 1.32;
      enemy.pulsePose = 1.1;
      if (Math.random() < 0.45) spawnSparkBurst(enemy.x, enemy.y, enemy.z, 1, 'steam');

      // Замораживающее касание при пикировании
      if (!enemy.moteHitDone) {
        for (const unit of getLivingPlayers()) {
          if (Math.abs(unit.y + 0.7 - enemy.y) < 1.25 &&
              Math.hypot(unit.x - enemy.x, unit.z - enemy.z) < 1.15) {
            enemy.moteHitDone = true;
            iceMobPulse(enemy, enemy.x, floor, enemy.z, 1.35, 5, ICE_MOTE_TOUCH);
            spawnWaveRingEffect(enemy.x, enemy.y, enemy.z, 1.15, 0x86f0ff);
            spawnSparkBurst(enemy.x, enemy.y, enemy.z, 10, 'steam');
            enemy.motePhase = 'recover';
            enemy.motePhaseTime = 0;
            return;
          }
        }
      }
      if (t >= 1 || blocked) {
        spawnIcePatch(enemy.x, floor, enemy.z, 1.1, 2.8, 'frost');
        enemy.motePhase = 'recover';
        enemy.motePhaseTime = 0;
      }
      return;
    }

    // recover
    const rec = Math.max(0, 1 - elapsed / 0.30);
    enemy.y += (floor + ICE_MOTE_HOVER - enemy.y) * Math.min(1, dt * 7);
    enemy.pitch = 0.25 * rec;
    enemy.scaleXZ = 1 + 0.12 * rec;
    enemy.scaleY = 1 - 0.1 * rec;
    enemy.pulsePose = 0.6 * rec;
    if (rec === 0) enemy.motePhase = 'hover';
  },

  die(enemy) {
    // Хрупкое разрушение — ледяное крошево и короткий импульс стужи
    const floor = enemy.groundY ?? getGroundHeightAt(enemy.x, enemy.y, enemy.z);
    iceMobPulse(enemy, enemy.x, floor, enemy.z, 1.5, 0, { slow: 1.1, vertical: 1.6 });
    spawnWaveRingEffect(enemy.x, enemy.y, enemy.z, 1.15, 0x8ef2ff);
    spawnSparkBurst(enemy.x, enemy.y, enemy.z, 16, 'steam');
  }
};
