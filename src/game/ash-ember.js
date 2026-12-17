function buildAshEmber(art) {
  const rock = new THREE.IcosahedronGeometry(1, 0);
  const chip = new THREE.TetrahedronGeometry(1, 0);
  const shell = [
    [-0.48, 0.19, 0.22, 0.48, 0.54, 0.49, 0x332725],
    [0.44, 0.23, 0.18, 0.49, 0.49, 0.55, 0x462e27],
    [-0.06, 0.46, 0.27, 0.59, 0.32, 0.45, 0x4f362e],
    [0.04, -0.38, 0.38, 0.58, 0.29, 0.42, 0x2d2220],
    [0.39, -0.31, -0.02, 0.46, 0.39, 0.49, 0x352523],
    [-0.34, -0.24, -0.27, 0.52, 0.42, 0.50, 0x382723],
    [0.09, 0.26, -0.40, 0.57, 0.41, 0.44, 0x302525]
  ];
  // Раскалённое ядро и глубокая светящаяся пасть между базальтовыми пластинами
  art.part('body', rock, 0xff4b0a, [0, 0, 0], [0.2, 0, 0], [0.79, 0.66, 0.73], true);
  art.part('body', rock, 0xff9a20, [0.02, -0.05, 0.46], [0.2, 0.2, 0], [0.43, 0.35, 0.27], true);
  art.part('body', rock, 0xffd166, [0, -0.17, 0.63], [0.1, 0, 0], [0.29, 0.14, 0.21], true);
  shell.forEach(([x, y, z, sx, sy, sz, color], i) => {
    art.part('body', rock, color, [x, y, z], [i * 0.8, i * 0.58, i * 0.32], [sx, sy, sz]);
  });

  // Светящиеся швы панциря и щелевые глаза под базальтовыми надбровьями
  const seams = [
    [[-0.66, 0.46, 0.45], [-0.49, 0.29, 0.64], [-0.54, 0.15, 0.68], [-0.28, -0.02, 0.71]],
    [[0.13, 0.67, 0.42], [0.06, 0.53, 0.65], [0.19, 0.38, 0.65], [0.12, 0.22, 0.78]],
    [[0.77, 0.29, 0.38], [0.66, 0.10, 0.52], [0.68, -0.06, 0.61], [0.32, -0.19, 0.74]],
    [[-0.53, -0.41, 0.49], [-0.29, -0.32, 0.71], [-0.11, -0.45, 0.72], [0.14, -0.36, 0.77]],
    [[0.59, 0.43, -0.42], [0.35, 0.40, -0.61], [0.41, 0.18, -0.75], [0.16, 0.09, -0.76]]
  ];
  for (const seam of seams) {
    for (let i = 1; i < seam.length; i++) {
      art.spike('body', seam[i - 1], seam[i], i === 1 ? 0.009 : 0.027, i === seam.length - 1 ? 0.016 : 0.027, 0xff6411, true, 3);
    }
  }
  for (const side of [-1, 1]) {
    art.spike('body', [side * 0.15, 0.09, 0.79], [side * 0.51, 0.24, 0.67], 0.072, 0.024, 0xff8513, true, 4);
    art.spike('body', [side * 0.16, 0.09, 0.84], [side * 0.42, 0.198, 0.76], 0.035, 0.012, 0xffebaa, true, 3);
    art.spike('body', [side * 0.12, 0.18, 0.78], [side * 0.57, 0.34, 0.63], 0.072, 0.028, 0x54372d, false, 4);

    // Клыки широкой огненной пасти
    art.spike('body', [side * 0.21, -0.11, 0.75], [side * 0.18, -0.22, 0.79], 0.042, 0.008, 0x4b2920, false, 3);
    art.spike('body', [side * 0.11, -0.26, 0.78], [side * 0.13, -0.16, 0.80], 0.034, 0.007, 0x4b2920, false, 3);

    const elbow = [side * 0.88, -0.12, 0.22];
    const fist = [side * 1.03, -0.26, 0.40];
    art.spike('body', [side * 0.59, 0.06, 0.17], elbow, 0.13, 0.081, 0xff5810, true, 4);
    art.spike('body', elbow, fist, 0.085, 0.11, 0xff9c21, true, 4);
    art.part('body', rock, 0x422820, fist, [0.3, side * 0.7, 0], [0.16, 0.14, 0.17]);
    art.spike('body', [fist[0], fist[1] + 0.055, 0.51], [fist[0] + side * 0.075, fist[1] - 0.055, 0.49], 0.027, 0.012, 0xffa52b, true, 3);

    const ankle = [side * 0.48, -0.81, 0.23];
    art.spike('body', [side * 0.29, -0.46, 0.09], ankle, 0.14, 0.085, 0xf6510e, true, 4);
    art.part('body', rock, 0x30221d, [ankle[0], -0.89, 0.30], [0.2, side * 0.35, 0], [0.19, 0.14, 0.27]);
    art.spike('body', [ankle[0] - 0.08, -0.88, 0.47], [ankle[0] + 0.09, -0.84, 0.49], 0.019, 0.038, 0xff911d, true, 3);
  }
  art.spike('body', [-0.29, -0.16, 0.75], [-0.08, -0.26, 0.79], 0.022, 0.036, 0x672718, false, 4);
  art.spike('body', [-0.08, -0.26, 0.79], [0.21, -0.20, 0.76], 0.036, 0.012, 0x672718, false, 4);

  addAshFlame(art, 'body', [-0.1, 0.53, -0.20], [-0.24, 0.83, -0.39], [-0.49, 1.37, -0.84], 0.25);
  addAshFlame(art, 'body', [0.36, 0.40, -0.23], [0.46, 0.61, -0.45], [0.53, 1.02, -0.96], 0.18);
  addAshFlame(art, 'body', [-0.40, 0.37, -0.17], [-0.61, 0.58, -0.31], [-0.80, 0.92, -0.62], 0.15);
  art.part('body', chip, 0xffac32, [-0.64, 1.31, -0.94], [0.6, 0.4, 0.83], [0.09, 0.13, 0.09], true);
  art.part('body', chip, 0xff6414, [0.34, 1.14, -0.98], [1.2, 0.55, 0.25], [0.08, 0.12, 0.08], true);
}

const ASH_EMBER_HOP_WINDUP = 0.21;
const ASH_EMBER_ROLL_TIME = 0.28;
const ASH_EMBER_FLASH_WINDUP = 0.45;
const ASH_EMBER_FLASH_FIRE = 0.18;
const ASH_EMBER_FLASH_RECOVER = 0.68;
const ASH_EMBER_AGGRO_TIME = 0.28;
const ASH_EMBER_STAGGER_TIME = 0.52;

function aimAshEmber(enemy, dx, dz) {
  const distance = Math.hypot(dx, dz);
  if (distance > 0.001) {
    enemy.emberDirX = dx / distance;
    enemy.emberDirZ = dz / distance;
  }
  enemy.facingYaw = Math.atan2(enemy.emberDirX, enemy.emberDirZ);
}

function startAshEmberRoll(enemy, momentum) {
  enemy.jumpState = 'roll';
  enemy.jumpTimer = 0;
  enemy.emberMomentum = momentum;
  enemy.scaleY = 0.77;
  enemy.scaleXZ = 1.18;
  enemy.pitch = 0.50;
  enemy.roll = 0;
}

// Стая: если перед мобом уже 2+ союзника, корректируем вектор прыжка по дуге вбок (~2 м).
function countAlliesAhead(enemy, dirX, dirZ) {
  if (!state.enemies) return 0;
  let count = 0;
  for (let i = 0; i < state.enemies.length; i++) {
    const other = state.enemies[i];
    if (!other || other === enemy || other.type !== 's' || other.hp <= 0) continue;
    const ox = other.x - enemy.x;
    const oz = other.z - enemy.z;
    const dSq = ox * ox + oz * oz;
    if (dSq > 6.25 || dSq < 0.01) continue;
    if (ox * dirX + oz * dirZ > 0.35) count++;
  }
  return count;
}

function alertNearbyEmbers(enemy) {
  if (!state.enemies) return;
  for (let i = 0; i < state.enemies.length; i++) {
    const other = state.enemies[i];
    if (!other || other === enemy || other.type !== 's' || other.hp <= 0 || other.emberAggroed) continue;
    if ((other.x - enemy.x) ** 2 + (other.z - enemy.z) ** 2 <= 36) {
      other.emberAggroed = 1;
    }
  }
}

const ASH_EMBER = {
  hp: 10,
  speed: 3.9,
  radius: 0.48,

  init(enemy) {
    enemy.jumpState = 'idle';
    enemy.jumpTimer = -Math.random() * 0.45;
    enemy.emberFlashCooldown = 1.2 + Math.random() * 1.1;
    enemy.emberIdleHopTimer = 0.8 + Math.random() * 0.4;
    enemy.emberDirX = 0;
    enemy.emberDirZ = 1;
    enemy.emberSide = Math.random() < 0.5 ? -1 : 1;
    enemy.emberAggroed = 0;
    enemy.emberPrevHp = enemy.hp;
    enemy.emberBiteHit = false;
    enemy.emberRebound = false;
    enemy.pulsePose = 0;
    enemy.roll = 0;
  },

  move(enemy, target, dt, motion) {
    enemy.emberFromX = enemy.x;
    enemy.emberFromZ = enemy.z;
    const phase = enemy.jumpState;
    if (phase === 'idle') {
      if (motion.distance < 2.4 && Math.abs(target.y - enemy.y) < 1.5) {
        const forward = Math.max(-0.45, (motion.distance - 1.75) * 0.55);
        const side = enemy.emberSide * 0.55;
        motion.vx = motion.speed * (motion.ux * forward + motion.uz * side);
        motion.vz = motion.speed * (motion.uz * forward - motion.ux * side);
        motion.navigate = false;
      }
      return;
    }
    if (phase === 'aggro' || phase === 'crouch' || phase === 'flashWindup' || phase === 'flashRecover') {
      motion.vx = motion.vz = 0;
      motion.navigate = false;
      return;
    }
    let pace = 0;
    if (phase === 'flashFire') pace = -0.85; // Отдача назад от выстрела Вспышки
    else if (phase === 'hop') pace = enemy.emberMomentum;
    else if (phase === 'roll') pace = enemy.emberMomentum * Math.max(0, 1 - enemy.jumpTimer / ASH_EMBER_ROLL_TIME);
    else if (phase === 'stagger') pace = -1.35 * Math.max(0, 1 - enemy.jumpTimer / ASH_EMBER_STAGGER_TIME);
    motion.vx = motion.speed * enemy.emberDirX * pace;
    motion.vz = motion.speed * enemy.emberDirZ * pace;
    motion.navigate = false;
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const phase = enemy.jumpState;
    const hpDrop = (enemy.emberPrevHp ?? enemy.hp) - enemy.hp;
    enemy.emberPrevHp = enemy.hp;
    enemy.jumpTimer += dt;
    enemy.emberFlashCooldown -= dt;
    enemy.pulsePose = Math.max(0, (enemy.pulsePose || 0) - 3.2 * dt);
    if (phase !== 'hop') ashMobGround(enemy, groundY, dt);

    // Реакция на урон: срыв сжатия / Вспышки; попадание во время вдоха Вспышки -> преждевременная детонация!
    if (hpDrop > 0.05 && phase !== 'stagger') {
      if (phase === 'flashWindup') {
        spawnWaveRingEffect(enemy.x, groundY + 0.08, enemy.z, 2.15, 0xffa838);
        spawnSparkBurst(enemy.x, enemy.y + 0.35, enemy.z, 20, 'fire');
        ashMobBlast(enemy, enemy.x, enemy.y, enemy.z, 2.15, 6, { knockback: 4.5, friendlyFire: true });
      }
      if (phase === 'crouch' || phase === 'flashWindup' || hpDrop >= enemy.maxHp * 0.32) {
        aimAshEmber(enemy, target.x - enemy.x, target.z - enemy.z);
        enemy.jumpState = 'stagger';
        enemy.jumpTimer = 0;
        enemy.emberFlipped = hpDrop >= enemy.maxHp * 0.35;
        return;
      }
    }

    if (phase === 'stagger') {
      const k = Math.min(1, enemy.jumpTimer / ASH_EMBER_STAGGER_TIME);
      enemy.pitch = enemy.emberFlipped ? Math.PI * (1 - k) : -0.38 * (1 - k);
      enemy.roll = enemy.emberFlipped ? Math.sin(k * Math.PI * 3) * 0.45 : 0;
      enemy.scaleY = 0.82 + 0.18 * k;
      enemy.scaleXZ = 1.15 - 0.15 * k;
      if (k >= 1) {
        enemy.jumpState = 'idle';
        enemy.jumpTimer = 0;
        enemy.pitch = 0;
        enemy.roll = 0;
      }
      return;
    }

    if (phase === 'aggro') {
      const k = Math.min(1, enemy.jumpTimer / ASH_EMBER_AGGRO_TIME);
      enemy.scaleY = 1 + 0.18 * Math.sin(k * Math.PI);
      enemy.scaleXZ = 1 + 0.1 * Math.sin(k * Math.PI);
      enemy.pitch = -0.22 * Math.sin(k * Math.PI);
      enemy.pulsePose = 0.8;
      if (k >= 1) {
        enemy.jumpState = 'crouch';
        enemy.jumpTimer = 0;
        enemy.pitch = 0;
      }
      return;
    }

    if (phase === 'idle') {
      // Дыхание корпуса и ритмичные подскоки в покое
      const t = state.elapsedTime + (enemy.aggroSlot || 0) * 0.7;
      const breath = Math.sin(t * 3.6);
      enemy.scaleY = 1 + breath * 0.055;
      enemy.scaleXZ = 1 - breath * 0.04;
      enemy.pitch = 0;
      enemy.roll = Math.sin(t * 4.5) * 0.07;

      // Обнаружение цели: резкая стойка с рыком и оповещение стаи в радиусе 6 м
      if (!enemy.emberAggroed && dist < 14 && Math.abs(target.y - enemy.y) < 3.5) {
        enemy.emberAggroed = 1;
        aimAshEmber(enemy, target.x - enemy.x, target.z - enemy.z);
        enemy.jumpState = 'aggro';
        enemy.jumpTimer = 0;
        spawnSparkBurst(enemy.x, enemy.y + 0.42, enemy.z, 6, 'fire');
        alertNearbyEmbers(enemy);
        return;
      }

      // Вспышка (прямолинейный огненный выстрел на средней дистанции 2.5–5.5 м)
      if (enemy.emberFlashCooldown <= 0 && dist >= 2.5 && dist <= 5.5 && Math.abs(target.y - enemy.y) < 1.65) {
        aimAshEmber(enemy, target.x - enemy.x, target.z - enemy.z);
        enemy.jumpState = 'flashWindup';
        enemy.jumpTimer = 0;
        spawnWaveRingEffect(enemy.x, groundY + 0.05, enemy.z, 0.85, 0xff8c28);
        return;
      }

      // Переход в четырёхфазный прыжок (сжатие -> толчок -> полёт -> качение)
      if (!blocked && dist > 1.8 && dist < 16 && enemy.jumpTimer > 0.34) {
        const dx = enemy.x - enemy.emberFromX;
        const dz = enemy.z - enemy.emberFromZ;
        let dirX = dx * dx + dz * dz > 0.000001 ? dx : target.x - enemy.x;
        let dirZ = dx * dx + dz * dz > 0.000001 ? dz : target.z - enemy.z;
        const len = Math.hypot(dirX, dirZ) || 1;
        dirX /= len;
        dirZ /= len;
        if (countAlliesAhead(enemy, dirX, dirZ) >= 2) {
          // Обход по дуге вбок (~1.8 м), чтобы стая распределялась веером
          const s = enemy.emberSide * 0.55;
          const fx = dirX - dirZ * s;
          const fz = dirZ + dirX * s;
          dirX = fx;
          dirZ = fz;
        }
        aimAshEmber(enemy, dirX, dirZ);
        enemy.jumpState = 'crouch';
        enemy.jumpTimer = 0;
      }
      return;
    }

    if (phase === 'flashWindup') {
      const k = Math.min(1, enemy.jumpTimer / ASH_EMBER_FLASH_WINDUP);
      aimAshEmber(enemy, target.x - enemy.x, target.z - enemy.z);
      // Раздувание корпуса (+14%) и подъём пасти на цель
      enemy.scaleXZ = 1 + 0.15 * k;
      enemy.scaleY = 1 + 0.12 * k;
      enemy.pitch = -0.24 * k;
      enemy.pulsePose = 0.4 + 0.6 * k;
      if (Math.random() < 0.35) spawnSparkBurst(enemy.x + enemy.emberDirX * 0.35, enemy.y + 0.35, enemy.z + enemy.emberDirZ * 0.35, 1, 'fire');
      if (k < 1) return;

      enemy.jumpState = 'flashFire';
      enemy.jumpTimer = 0;
      enemy.emberFlashCooldown = 2.6 + Math.random() * 1.1;
      const sx = enemy.x + enemy.emberDirX * 0.4;
      const sy = enemy.y + 0.38;
      const sz = enemy.z + enemy.emberDirZ * 0.4;
      spawnAshBolt(enemy, sx, sy, sz, target.x, target.y + 0.85, target.z, 8, 13.8, { lifetime: 1.1, hitRadius: 0.68 });
      spawnSparkBurst(sx, sy, sz, 11, 'fire');
      enemy.scaleY = 0.88;
      enemy.scaleXZ = 1.16;
      enemy.pitch = -0.35;
      return;
    }

    if (phase === 'flashFire') {
      const k = Math.min(1, enemy.jumpTimer / ASH_EMBER_FLASH_FIRE);
      enemy.pitch = -0.35 * (1 - k);
      if (k >= 1) {
        enemy.jumpState = 'flashRecover';
        enemy.jumpTimer = 0;
      }
      return;
    }

    if (phase === 'flashRecover') {
      const k = Math.min(1, enemy.jumpTimer / ASH_EMBER_FLASH_RECOVER);
      enemy.scaleY = 0.94 + 0.06 * k;
      enemy.scaleXZ = 1.08 - 0.08 * k;
      enemy.roll = Math.sin(k * Math.PI * 3) * 0.11 * (1 - k);
      if (Math.random() < 0.18) spawnSmokePuff(enemy.x, enemy.y + 0.35, enemy.z, 1);
      if (k >= 1) {
        enemy.jumpState = 'idle';
        enemy.jumpTimer = 0;
        enemy.facingYaw = undefined;
        enemy.roll = 0;
      }
      return;
    }

    if (phase === 'crouch') {
      const k = Math.min(1, enemy.jumpTimer / ASH_EMBER_HOP_WINDUP);
      enemy.scaleY = 1 - 0.40 * k;
      enemy.scaleXZ = 1 + 0.28 * k;
      enemy.pitch = -0.22 * k;
      if (k < 1) return;

      enemy.jumpState = 'hop';
      enemy.jumpTimer = 0;
      enemy.emberBiteHit = false;
      enemy.emberRebound = false;
      enemy.emberMomentum = dist < 4.5 ? 1.55 : 1.78;
      enemy.jumpVelocityY = dist < 4.5 ? 5.8 : 6.8;
      enemy.scaleY = 1.26;
      enemy.scaleXZ = 0.82;
      if (dist < 35) spawnSparkBurst(enemy.x, groundY + 0.12, enemy.z, 8, 'fire');
      return;
    }

    if (phase === 'hop') {
      if (blocked) {
        // Отскок от стены под углом и переход в перекат
        enemy.emberDirX = -enemy.emberDirX * 0.6;
        enemy.emberDirZ = -enemy.emberDirZ * 0.6;
        enemy.emberMomentum = 0.55;
      }
      // Контактный выпад в прыжке с отскоком назад (~1.2 м)
      if (!enemy.emberBiteHit && !enemy.emberRebound && Math.abs(target.y - enemy.y) < 1.35) {
        const dSq = (target.x - enemy.x) ** 2 + (target.z - enemy.z) ** 2;
        const reach = enemy.radius + 0.58;
        if (dSq <= reach * reach) {
          enemy.emberBiteHit = true;
          enemy.emberRebound = true;
          ashMobHit(enemy, target, 6);
          spawnSparkBurst(enemy.x, enemy.y + 0.35, enemy.z, 9, 'fire');
          enemy.emberDirX = -enemy.emberDirX;
          enemy.emberDirZ = -enemy.emberDirZ;
          enemy.emberMomentum = 0.95;
          enemy.jumpVelocityY = Math.max(enemy.jumpVelocityY, 3.2);
        }
      }
      const gravity = 23;
      const nextY = enemy.y + enemy.jumpVelocityY * dt - 0.5 * gravity * dt * dt;
      enemy.jumpVelocityY -= gravity * dt;
      enemy.y = Math.max(groundY, nextY);
      enemy.pitch = Math.min(0.55, 1.55 * enemy.jumpTimer - 0.30);
      enemy.roll = Math.sin(enemy.jumpTimer * 14) * 0.18;
      const stretch = Math.min(0.24, Math.abs(enemy.jumpVelocityY) * 0.034);
      enemy.scaleY = 1 + stretch;
      enemy.scaleXZ = 1 - stretch * 0.68;
      if (Math.random() < 0.25) spawnSparkBurst(enemy.x, enemy.y + 0.22, enemy.z, 1, 'fire');
      if (enemy.jumpVelocityY <= 0 && nextY <= groundY) {
        startAshEmberRoll(enemy, enemy.emberMomentum * 0.78);
        if (dist < 35) spawnSparkBurst(enemy.x, groundY, enemy.z, 7, 'land');
      }
      return;
    }

    if (phase === 'roll') {
      if (blocked) enemy.emberMomentum = 0;
      const k = Math.min(1, enemy.jumpTimer / ASH_EMBER_ROLL_TIME);
      enemy.pitch = 0.50 + (Math.PI * 2 - 0.50) * k * (2 - k);
      enemy.scaleY = 0.77 + 0.23 * k;
      enemy.scaleXZ = 1.18 - 0.18 * k;
      if (k === 1) {
        enemy.jumpState = 'idle';
        enemy.jumpTimer = -Math.random() * 0.22;
        enemy.facingYaw = undefined;
        enemy.pitch = 0;
        enemy.roll = 0;
      }
    }
  },

  die(enemy) {
    // Предсмертная задержка (~0.40 с) -> взрывной распад по радиусу 2.25 м с горящими фрагментами
    spawnSparkBurst(enemy.x, enemy.y + 0.32, enemy.z, 10, 'fire');
    spawnAshDelayedDetonation(enemy, enemy.x, enemy.y, enemy.z, 0.40, 2.25, 7, {
      knockback: 5.5,
      color: 0xff9a30,
      embers: true
    });
  }
};
