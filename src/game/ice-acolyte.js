function buildIceAcolyte(art) {
  const snow = 0xe8fbff;
  const frost = 0xa0def4;
  const ice = 0x58a9d6;
  const blue = 0x306aa8;
  const cloth = 0x26384e;
  const clothDark = 0x162231;
  const bone = 0xd6e6f0;
  const wood = 0x35414d;
  const cyan = 0x70f3ff;
  const core = 0xeaffff;

  const gemGeo = new THREE.OctahedronGeometry(1);
  const stoneGeo = new THREE.IcosahedronGeometry(1, 0);
  const gem = (node, pos, scale, color, rot, glow = false) =>
    art.part(node, gemGeo, color, pos, rot, scale, glow);
  const stone = (node, pos, scale, color, rot) =>
    art.part(node, stoneGeo, color, pos, rot, scale);

  // Обледенелая мантия, подол с ритуальными рунами и капюшон
  art.joint('mantle', 'body', [0, 1.38, -0.04]);
  art.part('mantle', new THREE.CylinderGeometry(0.28, 0.72, 1.32, 7), clothDark,
    [0, -0.68, 0], [0.05, 0.2, 0], [1, 1, 0.68]);
  // Задний рваный плащ
  addIceShard(
    art, 'mantle',
    [[-0.38, 0.44, -0.14], [0.36, 0.44, -0.16], [0.60, -0.78, -0.28],
      [0.72, -1.16, -0.40], [0.24, -1.30, -0.46], [-0.12, -1.20, -0.54],
      [-0.68, -1.34, -0.56], [-0.96, -1.10, -0.52], [-0.70, -0.66, -0.38]],
    [-0.10, -0.44, -0.54], [0, -0.50, -0.08],
    [cloth, blue, clothDark, cloth, clothDark, blue, cloth, cloth], clothDark
  );

  for (const s of [-1, 1]) {
    const p = (x, y, z) => [s * x, y, z];
    // Передние полосы подола мантии
    addIceShard(
      art, 'mantle',
      [p(0.09, 0.06, 0.24), p(0.32, 0.04, 0.24), p(0.62, -1.12, 0.36),
        p(0.22, -1.32, 0.40), p(0.08, -1.14, 0.42)],
      p(0.30, -0.70, 0.45), p(0.26, -0.70, 0.14),
      [cloth, ice, blue, cloth, blue], clothDark
    );
    // Ритуальные руны на подоле (светящиеся штрихи)
    art.spike('mantle', p(0.18, -0.24, 0.41), p(0.34, -1.14, 0.47), 0.028, 0.016, cyan, true, 3);
    art.spike('mantle', p(0.20, -0.52, 0.43), p(0.34, -0.58, 0.44), 0.016, 0.014, frost, true, 3);
    art.spike('mantle', p(0.24, -0.84, 0.45), p(0.38, -0.90, 0.46), 0.016, 0.014, frost, true, 3);
    // Сапоги
    gem('body', p(0.22, 0.10, 0.20), [0.16, 0.10, 0.24], clothDark, [0, -s * 0.22, 0]);
  }

  // Торс, пояс с подсумками и ледяные молитвенные чётки
  stone('body', [0, 1.78, 0.02], [0.38, 0.54, 0.28], cloth);
  art.spike('body', [-0.30, 1.38, 0.24], [0.30, 1.38, 0.24], 0.065, 0.065, wood, false, 5);
  gem('body', [0, 1.38, 0.30], [0.095, 0.085, 0.045], frost);
  // Ледяные молитвенные чётки на груди (бусины и центральный кристалл)
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.105;
    const y = 1.88 + Math.abs(i) * 0.055;
    gem('body', [x, y, 0.31 - Math.abs(i) * 0.02], [0.042, 0.052, 0.042], i === 0 ? cyan : frost, undefined, i === 0);
  }
  gem('body', [0, 1.74, 0.34], [0.075, 0.14, 0.055], cyan, undefined, true);
  gem('body', [0.22, 1.16, 0.28], [0.055, 0.12, 0.045], ice, [0.1, 0, -0.15]);

  // Обледенелый капюшон и череп со светящимися глазницами
  stone('body', [0, 2.48, -0.02], [0.38, 0.46, 0.36], blue);
  gem('body', [0, 2.70, -0.06], [0.29, 0.44, 0.26], frost, [-0.24, 0, 0]);
  // Лицо-череп
  stone('body', [0, 2.46, 0.24], [0.20, 0.24, 0.14], bone);
  gem('body', [0, 2.26, 0.24], [0.12, 0.10, 0.09], clothDark);
  for (const s of [-1, 1]) {
    const p = (x, y, z) => [s * x, y, z];
    // Края капюшона с сосульками
    addIceShard(
      art, 'body',
      [p(0, 2.98, 0.08), p(0.25, 2.76, 0.16), p(0.36, 2.56, 0.20),
        p(0.33, 2.26, 0.18), p(0.18, 2.12, 0.32), p(0.13, 2.42, 0.35), p(0.09, 2.70, 0.32)],
      p(0.22, 2.60, 0.38), p(0.16, 2.60, 0.12),
      [ice, frost, blue, frost, snow, frost, snow], blue
    );
    // Светящиеся глаза черепа
    gem('body', p(0.078, 2.50, 0.345), [0.048, 0.032, 0.02], clothDark, [0, 0, s * 0.16]);
    gem('body', p(0.078, 2.50, 0.36), [0.034, 0.022, 0.015], cyan, [0, 0, s * 0.16], true);
    // Обледенелая накидка на плечах
    stone('body', p(0.32, 2.04, -0.01), [0.28, 0.22, 0.30], frost, [0.18, s * 0.3, s * 0.2]);
    art.spike('body', p(0.46, 2.04, 0.10), p(0.58, 1.84, 0.14), 0.065, 0, snow, false, 4);
  }

  // Посох вечного инея (правая рука)
  art.joint('staff', 'body', [0.74, 1.62, 0.42]);
  art.spike('body', [0.32, 2.00, 0.04], [0.50, 1.56, 0.22], 0.16, 0.12, cloth, false, 6);
  art.spike('body', [0.50, 1.56, 0.22], [0.74, 1.62, 0.42], 0.12, 0.085, frost, false, 6);
  stone('staff', [0, 0, 0], [0.11, 0.10, 0.11], frost);
  art.spike('staff', [0.02, -1.52, -0.10], [-0.03, 0.72, 0.05], 0.048, 0.058, wood, false, 5);
  art.spike('staff', [-0.03, 0.72, 0.05], [0.04, 0.90, 0.06], 0.075, 0.095, ice, false, 5);
  art.spike('staff', [0.02, -1.52, -0.10], [0.02, -1.64, -0.11], 0.065, 0, blue, false, 4);
  art.joint('staffFocus', 'staff', [0.05, 1.18, 0.08]);
  for (const s of [-1, 1]) {
    const base = [0.04, 0.84, 0.06];
    const mid = [0.06 + s * 0.24, 1.14, 0.08 + s * 0.02];
    const top = [0.05 + s * 0.09, 1.46, 0.08];
    art.spike('staff', base, mid, 0.078, 0.070, ice, false, 4);
    art.spike('staff', mid, top, 0.068, 0.048, frost, false, 4);
    art.spike('staff', top, [0.05 + s * 0.03, 1.58, 0.09], 0.048, 0, snow, false, 4);
    // Сосульки под навершием
    art.spike('staff', mid, [mid[0], mid[1] - 0.32, mid[2]], 0.038, 0, snow, false, 3);
  }
  gem('staffFocus', [0, 0, 0], [0.095, 0.22, 0.095], cyan, undefined, true);
  gem('staffFocus', [0, 0, 0], [0.052, 0.13, 0.052], core, undefined, true);

  // Левая обмороженная кастующая рука
  art.joint('palm', 'body', [-0.54, 1.62, 0.24]);
  art.spike('body', [-0.32, 2.00, 0.0], [-0.54, 1.64, 0.18], 0.18, 0.12, cloth, false, 6);
  art.spike('palm', [0.04, 0.04, -0.06], [-0.26, 0.12, 0.24], 0.12, 0.082, frost, false, 6);
  gem('palm', [-0.30, 0.14, 0.28], [0.10, 0.075, 0.11], snow, [0.3, -0.3, 0]);
  gem('palm', [-0.40, 0.34, 0.32], [0.055, 0.14, 0.055], cyan, [0.1, 0, 0.25], true);

  return (joints, pose) => {
    const drift = Math.sin(pose.time * 2.6);
    const levitate = Math.max(0, pose.jump);
    const cast = Math.max(0, -pose.attack);
    const strike = Math.max(0, pose.attack);
    joints.mantle.rotation.y = 0.08 * drift + 0.08 * pose.stride;
    joints.mantle.rotation.x = 0.04 * drift + 0.14 * levitate;
    joints.staff.rotation.z = -0.10 - 0.18 * cast + 0.24 * levitate + 0.035 * drift;
    joints.staff.rotation.x = -0.35 * cast + 0.42 * strike;
    joints.staffFocus.rotation.y = pose.time * (2.0 + 3.0 * pose.pulse);
    joints.staffFocus.scale.setScalar(0.92 + 0.1 * drift + 0.48 * pose.pulse);
    joints.palm.rotation.x = -0.58 * cast - 0.45 * levitate + 0.08 * drift;
    joints.palm.rotation.z = -0.40 * cast - 0.52 * levitate;
  };
}

const ICE_ACOLYTE_BOLT_TELL = 0.50;
const ICE_ACOLYTE_RING_TELL = 0.72;
const ICE_ACOLYTE_RING_RADIUS = 3.6;
const ICE_ACOLYTE_SUMMON_TELL = 0.85;
const ICE_ACOLYTE_VEIL_TIME = 2.6;
const ICE_ACOLYTE_DASH_TIME = 0.30;
const ICE_ACOLYTE_DASH_SPEED = 11.4;

const ICE_ACOLYTE = {
  hp: 25,
  speed: 3.15,
  radius: 0.62,

  init(enemy) {
    const phase = ((enemy.aggroSlot || 1) * 2.399963) % (Math.PI * 2);
    enemy.acolyte = {
      phase: 'stride',
      timer: 0,
      time: phase,
      orbit: Math.sin(phase) < 0 ? -1 : 1,
      boltCd: 1.0 + Math.random() * 0.9,
      ringCd: 3.2 + Math.random() * 1.4,
      veilCd: 5.0 + Math.random() * 2.0,
      summonCd: 6.5 + Math.random() * 2.5,
      dashCd: 2.0,
      dashX: 0,
      dashZ: 1,
      trailCd: 0,
      minions: []
    };
    enemy.shield = 0;
  },

  move(enemy, target, dt, motion) {
    const ai = enemy.acolyte;
    if (ai.phase === 'dash') {
      motion.navigate = false;
      motion.vx = ai.dashX * ICE_ACOLYTE_DASH_SPEED;
      motion.vz = ai.dashZ * ICE_ACOLYTE_DASH_SPEED;
      return;
    }
    if (ai.phase !== 'stride') {
      motion.navigate = false;
      motion.vx = motion.vz = 0;
      return;
    }

    // 1. Ритуальный шаг + 2. Ледяное скольжение на средней дистанции
    const { distance, ux, uz, speed } = motion;
    if (distance > 12.5) return;
    motion.navigate = false;
    const radial = Math.max(-0.72, Math.min(0.45, (distance - 8.5) * 0.34));
    const strafe = ai.orbit * (0.52 + 0.16 * Math.sin(ai.time * 1.8));
    motion.vx = (ux * radial - uz * strafe) * speed;
    motion.vz = (uz * radial + ux * strafe) * speed;
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const ai = enemy.acolyte;
    ai.time += dt;
    ai.timer -= dt;
    ai.boltCd -= dt;
    ai.ringCd -= dt;
    ai.veilCd -= dt;
    ai.summonCd -= dt;
    ai.dashCd -= dt;
    ai.trailCd -= dt;

    const floor = groundY > state.lavaY + 0.05 ? groundY : (enemy.anchorY ?? enemy.y);
    enemy.anchorY = floor;
    const yaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
    enemy.facingYaw = (enemy.facingYaw ?? yaw) + angleDiff(yaw, enemy.facingYaw ?? yaw) * Math.min(1, dt * 8);

    const levitating = ai.phase === 'veil' || ai.phase === 'summon';
    const targetY = floor + (levitating ? 0.85 + Math.sin(ai.time * 5.0) * 0.12 : 0);
    if (levitating) {
      enemy.y += (targetY - enemy.y) * Math.min(1, dt * 6);
    } else {
      iceMobGround(enemy, floor, dt);
    }

    switch (ai.phase) {
      case 'stride': {
        enemy.shield = 0;
        enemy.attackPose = 0;
        enemy.jumpPose = 0;
        enemy.pulsePose = 0.15;
        enemy.roll = ai.orbit * 0.06;
        if (blocked) ai.orbit = -ai.orbit;

        // Инеевый след при скольжении
        if (ai.trailCd <= 0 && (enemy.moveAmount || 0) > 0.35) {
          ai.trailCd = 0.55;
          spawnSparkBurst(enemy.x, floor + 0.08, enemy.z, 2, 'steam');
        }

        if (Math.abs((target.lastGroundY ?? target.y) - floor) > 2.6) break;

        // 3. Инеевый рывок при сближении игрока
        if (dist < 3.6 && ai.dashCd <= 0) {
          const inv = 1 / Math.max(0.001, dist);
          const ux = (target.x - enemy.x) * inv;
          const uz = (target.z - enemy.z) * inv;
          const dx = -ux * 0.72 + uz * ai.orbit * 0.69;
          const dz = -uz * 0.72 - ux * ai.orbit * 0.69;
          const len = Math.hypot(dx, dz) || 1;
          ai.dashX = dx / len;
          ai.dashZ = dz / len;
          ai.phase = 'dash';
          ai.timer = ICE_ACOLYTE_DASH_TIME;
          ai.dashCd = 4.4;
          spawnWaveRingEffect(enemy.x, floor + 0.15, enemy.z, 1.35, 0x86f0ff);
          spawnSparkBurst(enemy.x, floor + 0.5, enemy.z, 10, 'steam');
          break;
        }

        // Кольцо инея — замедление по площади вокруг послушника
        if (dist < 4.8 && ai.ringCd <= 0) {
          ai.phase = 'ring';
          ai.timer = ICE_ACOLYTE_RING_TELL;
          iceMobWarning(enemy.x, floor, enemy.z, ICE_ACOLYTE_RING_RADIUS, ICE_ACOLYTE_RING_TELL);
          break;
        }

        // 4. Ритуальное парение + Инеевая пелена (защитный барьер)
        if (ai.veilCd <= 0 && dist < 15) {
          ai.phase = 'veil';
          ai.timer = ICE_ACOLYTE_VEIL_TIME;
          ai.veilCd = 9.5 + Math.random() * 2.5;
          enemy.shield = 1;
          spawnWaveRingEffect(enemy.x, floor + 0.8, enemy.z, 1.8, 0x82e9ff);
          break;
        }

        // Призыв мерзлявок (максимум 2 активных миньона на послушника)
        if (ai.summonCd <= 0 && dist < 15 && state.enemies.length < 70) {
          ai.minions = ai.minions.filter(m => m && m.hp > 0);
          if (ai.minions.length < 2) {
            ai.phase = 'summon';
            ai.timer = ICE_ACOLYTE_SUMMON_TELL;
            ai.summonCd = 11.0 + Math.random() * 2.5;
            spawnWaveRingEffect(enemy.x, floor + 0.2, enemy.z, 2.0, 0x70f3ff);
            break;
          }
          ai.summonCd = 3.0;
        }

        // Стрела инея
        if (ai.boltCd <= 0 && dist < 18) {
          ai.phase = 'bolt';
          ai.timer = ICE_ACOLYTE_BOLT_TELL;
          break;
        }
        break;
      }

      case 'dash': {
        enemy.roll = ai.orbit * 0.24;
        enemy.pulsePose = 0.7;
        if (ai.trailCd <= 0) {
          ai.trailCd = 0.14;
          spawnIcePatch(enemy.x, floor, enemy.z, 1.05, 3.0, 'frost');
        }
        if (ai.timer <= 0 || blocked) {
          ai.phase = 'stride';
          ai.orbit = -ai.orbit;
        }
        break;
      }

      case 'bolt': {
        const p = 1 - Math.max(0, ai.timer) / ICE_ACOLYTE_BOLT_TELL;
        enemy.attackPose = -p;
        enemy.pulsePose = 0.35 + 0.75 * p;
        enemy.roll = 0;
        if (ai.timer <= 0) {
          spawnIceMobBolt(
            enemy, enemy.x, enemy.y + 1.35, enemy.z,
            target.x, target.y + 0.85, target.z, 11, 16.5, 1.7
          );
          spawnSparkBurst(enemy.x, enemy.y + 1.35, enemy.z, 8, 'steam');
          ai.boltCd = 2.1 + Math.random() * 0.7;
          ai.phase = 'recover';
          ai.timer = 0.32;
          enemy.attackPose = 0.85;
        }
        break;
      }

      case 'ring': {
        const p = 1 - Math.max(0, ai.timer) / ICE_ACOLYTE_RING_TELL;
        enemy.attackPose = -0.8 * p;
        enemy.pulsePose = 0.5 + 0.9 * p;
        enemy.roll = 0;
        if (ai.timer <= 0) {
          iceMobPulse(enemy, enemy.x, floor, enemy.z, ICE_ACOLYTE_RING_RADIUS, 12, {
            slow: 2.6, shove: 4.5, vertical: 2.2
          });
          spawnIcePatch(enemy.x, floor, enemy.z, 2.2, 4.2, 'frost');
          spawnWaveRingEffect(enemy.x, floor + 0.15, enemy.z, ICE_ACOLYTE_RING_RADIUS, 0x72f4ff);
          spawnSparkBurst(enemy.x, floor + 0.35, enemy.z, 20, 'steam');
          ai.ringCd = 5.4 + Math.random() * 1.4;
          ai.phase = 'recover';
          ai.timer = 0.38;
          enemy.attackPose = 1.0;
        }
        break;
      }

      case 'veil': {
        enemy.shield = 1;
        enemy.jumpPose = 1;
        enemy.attackPose = -0.35;
        enemy.pulsePose = 0.85 + 0.25 * Math.sin(ai.time * 8);
        enemy.roll = 0;
        // Может выпустить одну стрелу инея под защитой пелены
        if (ai.boltCd <= 0 && dist < 17) {
          spawnIceMobBolt(
            enemy, enemy.x, enemy.y + 1.35, enemy.z,
            target.x, target.y + 0.85, target.z, 10, 15.5, 1.5
          );
          spawnSparkBurst(enemy.x, enemy.y + 1.35, enemy.z, 6, 'steam');
          ai.boltCd = 1.65;
        }
        if (ai.timer <= 0) {
          enemy.shield = 0;
          ai.phase = 'recover';
          ai.timer = 0.35;
        }
        break;
      }

      case 'summon': {
        const p = 1 - Math.max(0, ai.timer) / ICE_ACOLYTE_SUMMON_TELL;
        enemy.jumpPose = 0.85 * p;
        enemy.attackPose = -0.9 * p;
        enemy.pulsePose = 0.6 + 0.8 * p;
        enemy.roll = 0;
        if (ai.timer <= 0) {
          const toSpawn = Math.min(2, 2 - ai.minions.filter(m => m && m.hp > 0).length);
          for (let i = 0; i < toSpawn; i++) {
            const ang = enemy.facingYaw + (i === 0 ? -0.9 : 0.9);
            const sx = enemy.x + Math.sin(ang) * 1.7;
            const sz = enemy.z + Math.cos(ang) * 1.7;
            if (!isArenaBarrierAt(sx, floor + 0.8, sz)) {
              const minion = spawnEnemy('s', sx, sz, 0.85);
              minion.targetPlayer = target;
              minion.isRising = false;
              minion.y = floor + ICE_MOTE_HOVER;
              minion.groundY = floor;
              ai.minions.push(minion);
              spawnWaveRingEffect(sx, floor + 0.9, sz, 0.9, 0x8ef2ff);
            }
          }
          spawnSparkBurst(enemy.x, enemy.y + 1.1, enemy.z, 16, 'steam');
          ai.phase = 'recover';
          ai.timer = 0.42;
        }
        break;
      }

      case 'recover': {
        enemy.shield = 0;
        const r = Math.max(0, ai.timer) / 0.42;
        enemy.attackPose *= Math.max(0, 1 - dt * 8);
        enemy.jumpPose = r * 0.4;
        enemy.pulsePose = 0.4 * r;
        if (ai.timer <= 0) ai.phase = 'stride';
        break;
      }
    }
  },

  die(enemy) {
    // Рассеивание при гибели — вспышка стужи
    enemy.shield = 0;
    const floor = enemy.groundY ?? getGroundHeightAt(enemy.x, enemy.y, enemy.z);
    iceMobPulse(enemy, enemy.x, floor, enemy.z, 2.7, 6, { slow: 2.1, vertical: 2.0 });
    spawnWaveRingEffect(enemy.x, floor + 0.25, enemy.z, 2.7, 0x8ef2ff);
    spawnSparkBurst(enemy.x, enemy.y + 0.9, enemy.z, 28, 'steam');
  }
};
