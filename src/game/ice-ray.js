function buildIceRay(art) {
  const snow = 0xe8fbff;
  const frost = 0x9fe0f5;
  const ice = 0x55a8d4;
  const blue = 0x2d6aa6;
  const deep = 0x1b395c;
  const cyan = 0x70f3ff;
  const core = 0xeaffff;
  const gemGeo = new THREE.OctahedronGeometry(1);
  const stoneGeo = new THREE.IcosahedronGeometry(1, 0);

  const gem = (node, pos, scale, color, rot, glow = false) =>
    art.part(node, gemGeo, color, pos, rot, scale, glow);
  const stone = (node, pos, scale, color, rot, glow = false) =>
    art.part(node, stoneGeo, color, pos, rot, scale, glow);

  // Полупрозрачный ледяной панцирь + плоский клиновидный корпус ската
  stone('body', [0, 0.36, 0.15], [0.48, 0.22, 0.88], blue);
  addIceShard(
    art, 'body',
    [[-0.44, 0.37, 0.42], [-0.28, 0.35, 0.88], [0, 0.33, 1.08],
      [0.28, 0.35, 0.88], [0.44, 0.37, 0.42], [0.34, 0.36, -0.46],
      [0, 0.38, -0.78], [-0.34, 0.36, -0.46]],
    [0, 0.72, 0.28], [0, 0.18, 0.26],
    [frost, snow, frost, ice, snow, ice, blue, frost], deep
  );
  // Полупрозрачный ледяной панцирь (слой veil)
  stone('body', [0, 0.48, 0.18], [0.52, 0.24, 0.90], frost, undefined, 'veil');

  // Светящееся ядро стужи в центре спины и спинной гребень
  gem('body', [0, 0.62, 0.14], [0.16, 0.16, 0.32], cyan, [0.18, 0, 0], true);
  gem('body', [0, 0.65, 0.16], [0.09, 0.10, 0.18], core, [0.18, 0, 0], true);
  gem('body', [0, 0.58, -0.26], [0.11, 0.17, 0.24], ice, [0.22, 0, 0]);
  art.spike('body', [0, 0.55, -0.10], [0, 0.78, -0.34], 0.08, 0, snow, false, 4);

  // Сегментированный хлыст-хвост с ледяными шипами
  art.joint('rayTail', 'body', [0, 0.38, -0.68]);
  art.joint('rayTailTip', 'rayTail', [0, 0.05, -0.76]);
  art.spike('rayTail', [0, 0, 0.08], [0, 0.05, -0.76], 0.16, 0.075, ice, false, 5);
  for (let i = 0; i < 3; i++) {
    const z = -0.14 - i * 0.22;
    art.spike('rayTail', [0, 0.07, z], [0, 0.24 - i * 0.02, z - 0.12], 0.055 - i * 0.008, 0, snow, false, 3);
  }
  art.spike('rayTailTip', [0, 0, 0.04], [0, 0.36, -0.68], 0.078, 0.015, frost, false, 4);
  art.spike('rayTailTip', [0, 0.34, -0.66], [0, 0.56, -0.92], 0.032, 0, cyan, true, 3);
  art.spike('rayTailTip', [0, 0.14, -0.26], [0, 0.34, -0.44], 0.045, 0, snow, false, 3);

  // Крылья-лезвия из вечного льда, острые плавники и дыхальца морозного тумана
  for (const s of [-1, 1]) {
    const fin = s < 0 ? 'leftFin' : 'rightFin';
    art.joint(fin, 'body', [s * 0.28, 0.40, 0.08]);
    const p = (x, y, z) => [s * x, y, z];

    addIceShard(
      art, fin,
      [p(-0.08, 0.03, 0.48), p(0.66, 0.13, 0.28), p(1.88, 0.28, -0.40),
        p(1.30, 0.02, -0.70), p(0.92, -0.02, -0.60), p(0.74, -0.02, -0.84),
        p(0.44, 0, -0.60), p(0.08, 0.03, -0.72)],
      p(0.62, 0.22, -0.18), p(0.58, -0.12, -0.20),
      [snow, frost, snow, ice, frost, ice, blue, frost], blue
    );
    // Режущая светящаяся кромка крыла-лезвия
    art.spike(fin, p(0.18, 0.12, 0.36), p(1.78, 0.27, -0.38), 0.045, 0.008, cyan, true, 3);
    art.spike(fin, p(0.62, 0.20, -0.18), p(0.72, 0.0, -0.78), 0.032, 0, frost, false, 3);
    // Острые ледяные плавники-шипы по передней кромке
    art.spike(fin, p(0.54, 0.11, 0.26), p(0.84, 0.18, 0.44), 0.062, 0, snow, false, 3);
    art.spike(fin, p(1.06, 0.18, 0.04), p(1.36, 0.24, 0.18), 0.052, 0, snow, false, 3);

    // Передние головные рога-выступы
    art.spike('body', p(0.28, 0.39, 0.56), p(0.42, 0.42, 1.04), 0.125, 0, snow, false, 4);
    // Глаза
    gem('body', p(0.26, 0.50, 0.72), [0.105, 0.07, 0.10], deep, [0, s * 0.34, 0]);
    gem('body', p(0.27, 0.52, 0.78), [0.064, 0.034, 0.045], cyan, [0, s * 0.34, 0], true);
    // Дыхальца морозного тумана на щеках
    for (let i = 0; i < 3; i++) {
      const z = 0.36 - 0.18 * i;
      art.spike('body', p(0.35, 0.30, z + 0.05), p(0.45, 0.36, z - 0.06), 0.032, 0.016, cyan, true, 3);
    }
  }

  return (joints, pose) => {
    const flap = 0.09 * Math.sin(pose.time * 7.5);
    const windup = Math.max(0, -pose.attack);
    const slash = Math.max(0, pose.attack);
    const angle = 0.06 + 0.38 * pose.jump + flap + 0.34 * windup - 0.24 * slash;
    joints.leftFin.rotation.z = -angle;
    joints.rightFin.rotation.z = angle;
    joints.leftFin.rotation.x = joints.rightFin.rotation.x = 0.14 * pose.jump - flap - 0.18 * slash;
    joints.leftFin.rotation.y = 0.26 * slash - 0.16 * windup;
    joints.rightFin.rotation.y = -0.26 * slash + 0.16 * windup;
    joints.body.rotation.x = -0.22 * pose.jump + 0.12 * slash;
    joints.rayTail.rotation.y = 0.28 * Math.sin(pose.time * 6.0) + 0.22 * pose.stride;
    joints.rayTail.rotation.x = 0.24 * pose.jump + 0.25 * windup;
    joints.rayTailTip.rotation.y = 0.36 * Math.sin(pose.time * 6.0 - 0.75);
    joints.rayTailTip.rotation.x = 0.18 + 0.30 * windup;
  };
}

const ICE_RAY_HOVER = 0.36;
const ICE_RAY_DASH_TELL = 0.48;
const ICE_RAY_DASH_TIME = 0.56;
const ICE_RAY_DASH_SPEED = 13.8;
const ICE_RAY_FAN_TELL = 0.52;
const ICE_RAY_RECOVER = 0.42;

const ICE_RAY = {
  hp: 26,
  speed: 5.5,
  radius: 0.72,
  flying: true,

  spawnOffsetY() {
    return ICE_RAY_HOVER;
  },
  init(enemy) {
    const phase = ((enemy.aggroSlot || 1) * 1.61803398875 % 1) * Math.PI * 2;
    enemy.ray = {
      phase: 'glide',
      timer: 0,
      time: phase,
      orbit: Math.sin(phase) < 0 ? -1 : 1,
      dashCd: 1.4 + Math.random() * 1.1,
      fanCd: 2.2 + Math.random() * 1.2,
      slickCd: 0.4,
      dirX: 0,
      dirZ: 1,
      hitUnits: new Set()
    };
    enemy.targetY += ICE_RAY_HOVER;
  },

  move(enemy, target, dt, motion) {
    const ray = enemy.ray;
    if (ray.phase === 'dash-tell' || ray.phase === 'fan-tell' || ray.phase === 'recover') {
      motion.navigate = false;
      motion.vx = motion.vz = 0;
      return;
    }
    if (ray.phase === 'dash') {
      motion.navigate = false;
      motion.vx = ray.dirX * ICE_RAY_DASH_SPEED;
      motion.vz = ray.dirZ * ICE_RAY_DASH_SPEED;
      return;
    }

    // 1. Бреющее скольжение + 2. Скоростной вираж
    const { distance, ux, uz, speed } = motion;
    if (distance > 11) return;
    motion.navigate = false;
    const desired = 5.4;
    const radial = Math.max(-0.55, Math.min(0.85, (distance - desired) * 0.32));
    const bank = ray.orbit * (0.78 + 0.18 * Math.sin(ray.time * 2.3));
    motion.vx = (ux * radial - uz * bank) * speed;
    motion.vz = (uz * radial + ux * bank) * speed;
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const ray = enemy.ray;
    ray.time += dt;
    ray.timer -= dt;
    ray.dashCd -= dt;
    ray.fanCd -= dt;
    ray.slickCd -= dt;

    const floor = groundY > state.lavaY + 0.05 ? groundY : Math.max(state.lavaY, target.lastGroundY ?? target.y);
    const bob = Math.sin(ray.time * 5.2) * 0.08;
    const targetY = floor + ICE_RAY_HOVER + (ray.phase === 'dash' ? -0.08 : bob);
    enemy.y += (targetY - enemy.y) * Math.min(1, dt * 8);

    switch (ray.phase) {
      case 'glide': {
        if (blocked) ray.orbit = -ray.orbit;
        const yaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
        enemy.facingYaw = (enemy.facingYaw ?? yaw) + angleDiff(yaw, enemy.facingYaw ?? yaw) * Math.min(1, dt * 7);
        enemy.roll = ray.orbit * 0.26 + Math.sin(ray.time * 3.1) * 0.08;
        enemy.pitch = 0.04;
        enemy.attackPose = 0;
        enemy.jumpPose = 0.12 * Math.sin(ray.time * 4.5);
        enemy.pulsePose = 0.12;

        // Редкий след гололёда на скоростных виражах
        if (ray.slickCd <= 0 && dist < 11) {
          ray.slickCd = 1.45;
          spawnIcePatch(enemy.x, floor, enemy.z, 1.3, 4.0, 'slick');
        }

        if (Math.abs((target.lastGroundY ?? target.y) - floor) > 2.2) break;

        // 4. Стремительный рывок / Бреющий таран
        if (ray.dashCd <= 0 && dist > 2.2 && dist < 10.5) {
          const inv = 1 / Math.max(0.001, dist);
          ray.dirX = (target.x - enemy.x) * inv;
          ray.dirZ = (target.z - enemy.z) * inv;
          enemy.facingYaw = Math.atan2(ray.dirX, ray.dirZ);
          ray.phase = 'dash-tell';
          ray.timer = ICE_RAY_DASH_TELL;
          ray.hitUnits.clear();
          showIceMobLane(enemy, enemy.facingYaw, ICE_RAY_DASH_SPEED * ICE_RAY_DASH_TIME, 2.0, ICE_RAY_DASH_TELL);
          break;
        }

        // Ледяной веер — обморожение по площади
        if (ray.fanCd <= 0 && dist > 3.0 && dist < 11.0) {
          enemy.facingYaw = yaw;
          ray.phase = 'fan-tell';
          ray.timer = ICE_RAY_FAN_TELL;
          spawnSparkBurst(enemy.x, enemy.y + 0.25, enemy.z, 6, 'steam');
          break;
        }
        break;
      }

      case 'dash-tell': {
        const p = 1 - Math.max(0, ray.timer) / ICE_RAY_DASH_TELL;
        enemy.attackPose = -p;
        enemy.jumpPose = 0.45 * p;
        enemy.roll = 0;
        enemy.pitch = -0.14 * p;
        enemy.pulsePose = 0.4 + 0.7 * p;
        if (ray.timer <= 0) {
          clearIceMobAim(enemy);
          ray.phase = 'dash';
          ray.timer = ICE_RAY_DASH_TIME;
          ray.slickCd = 0;
          spawnSparkBurst(enemy.x, enemy.y + 0.15, enemy.z, 12, 'steam');
        }
        break;
      }

      case 'dash': {
        enemy.attackPose = 0.85;
        enemy.jumpPose = 0.2;
        enemy.roll = 0.22 * ray.orbit;
        enemy.pitch = 0.12;
        enemy.pulsePose = 1.0;

        // Полоса гололёда за скатом во время рывка
        if (ray.slickCd <= 0) {
          ray.slickCd = 0.12;
          spawnIcePatch(enemy.x, floor, enemy.z, 1.45, 5.2, 'slick');
          spawnSparkBurst(enemy.x, enemy.y, enemy.z, 2, 'steam');
        }

        // Бреющий таран / Рассекающий взмах крыльями
        for (const unit of getLivingPlayers()) {
          if (ray.hitUnits.has(unit)) continue;
          if (Math.abs(unit.y - floor) < 1.6 && Math.hypot(unit.x - enemy.x, unit.z - enemy.z) < 1.65) {
            ray.hitUnits.add(unit);
            iceMobPulse(enemy, enemy.x, floor, enemy.z, 1.85, 13, { slow: 1.5, shove: 6.5, slick: 1.8 });
            spawnWaveRingEffect(enemy.x, enemy.y, enemy.z, 1.6, 0x86f0ff);
          }
        }

        if (ray.timer <= 0 || blocked) {
          ray.phase = 'recover';
          ray.timer = ICE_RAY_RECOVER;
          ray.dashCd = 3.2 + Math.random() * 0.9;
          ray.orbit = -ray.orbit;
        }
        break;
      }

      case 'fan-tell': {
        const p = 1 - Math.max(0, ray.timer) / ICE_RAY_FAN_TELL;
        enemy.attackPose = -0.85 * p;
        enemy.jumpPose = 0.55 * p;
        enemy.roll = 0;
        enemy.pitch = -0.18 * p;
        enemy.pulsePose = 0.5 + 0.8 * p;
        if (ray.timer <= 0) {
          // 5 ледяных игл веером из дыхалец
          const baseYaw = enemy.facingYaw;
          for (let i = -2; i <= 2; i++) {
            const a = baseYaw + i * 0.21;
            const tx = enemy.x + Math.sin(a) * 14;
            const tz = enemy.z + Math.cos(a) * 14;
            spawnIceMobBolt(enemy, enemy.x, enemy.y + 0.35, enemy.z, tx, target.y + 0.8, tz, 9, 13.5, 1.8);
          }
          spawnWaveRingEffect(enemy.x, enemy.y + 0.2, enemy.z, 1.7, 0x8ef2ff);
          spawnSparkBurst(enemy.x, enemy.y + 0.3, enemy.z, 14, 'steam');
          ray.phase = 'recover';
          ray.timer = ICE_RAY_RECOVER;
          ray.fanCd = 3.6 + Math.random() * 1.0;
        }
        break;
      }

      case 'recover': {
        const r = Math.max(0, ray.timer) / ICE_RAY_RECOVER;
        enemy.attackPose = 0.6 * r;
        enemy.jumpPose = 0;
        enemy.pulsePose = 0.5 * r;
        enemy.roll *= Math.max(0, 1 - dt * 8);
        if (ray.timer <= 0) ray.phase = 'glide';
        break;
      }
    }
  },

  die(enemy) {
    // Раскол при гибели — ледяной взрыв осколков
    const floor = enemy.groundY ?? getGroundHeightAt(enemy.x, enemy.y, enemy.z);
    iceMobPulse(enemy, enemy.x, floor, enemy.z, 2.65, 9, { slow: 1.9, slick: 2.0, vertical: 2.0 });
    spawnWaveRingEffect(enemy.x, floor + 0.15, enemy.z, 2.65, 0x8ef2ff);
    spawnSparkBurst(enemy.x, enemy.y + 0.3, enemy.z, 28, 'steam');
  }
};
