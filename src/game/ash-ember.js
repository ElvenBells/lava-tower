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
  art.part('body', rock, 0xff4b0a, [0, 0, 0], [0.2, 0, 0], [0.79, 0.66, 0.73], true);
  art.part('body', rock, 0xff9a20, [0.02, -0.05, 0.46], [0.2, 0.2, 0], [0.43, 0.35, 0.27], true);
  shell.forEach(([x, y, z, sx, sy, sz, color], i) => {
    art.part('body', rock, color, [x, y, z], [i * 0.8, i * 0.58, i * 0.32], [sx, sy, sz]);
  });

  // Broken shell seams run into the exposed heart; the eye slits sit under basalt brows.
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

const ASH_EMBER_RUSH_WINDUP = 0.34;
const ASH_EMBER_RUSH_TIME = 0.41;
const ASH_EMBER_HOP_WINDUP = 0.18;
const ASH_EMBER_ROLL_TIME = 0.32;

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
}

const ASH_EMBER = {
  hp: 10,
  speed: 3.8,
  radius: 0.48,

  init(enemy) {
    enemy.jumpState = 'idle';
    enemy.jumpTimer = -Math.random() * 0.45;
    enemy.emberRushCooldown = 0.4 + Math.random() * 0.8;
    enemy.emberDirX = 0;
    enemy.emberDirZ = 1;
    enemy.emberSide = Math.random() < 0.5 ? -1 : 1;
  },

  move(enemy, target, dt, motion) {
    enemy.emberFromX = enemy.x;
    enemy.emberFromZ = enemy.z;
    const phase = enemy.jumpState;
    if (phase === 'idle') {
      if (motion.distance < 2.35 && Math.abs(target.y - enemy.y) < 1.5) {
        // Never pile directly into the target's center while waiting for a rush.
        const forward = Math.max(-0.45, (motion.distance - 1.65) * 0.55);
        const side = enemy.emberSide * 0.50;
        motion.vx = motion.speed * (motion.ux * forward + motion.uz * side);
        motion.vz = motion.speed * (motion.uz * forward - motion.ux * side);
        motion.navigate = false;
      }
      return;
    }

    let pace = 0;
    if (phase === 'rush') pace = 2.85;
    if (phase === 'hop') pace = enemy.emberMomentum;
    if (phase === 'roll') pace = enemy.emberMomentum * Math.max(0, 1 - enemy.jumpTimer / ASH_EMBER_ROLL_TIME);
    motion.vx = motion.speed * enemy.emberDirX * pace;
    motion.vz = motion.speed * enemy.emberDirZ * pace;
    motion.navigate = false;
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const phase = enemy.jumpState;
    enemy.jumpTimer += dt;
    enemy.emberRushCooldown -= dt;
    if (phase !== 'hop') ashMobGround(enemy, groundY, dt);

    if (phase === 'idle') {
      if (enemy.emberRushCooldown <= 0 && dist < 4.5 && Math.abs(target.y - enemy.y) < 1.45) {
        aimAshEmber(enemy, target.x - enemy.x, target.z - enemy.z);
        enemy.jumpState = 'rushWindup';
        enemy.jumpTimer = 0;
        spawnWaveRingEffect(enemy.x, groundY, enemy.z, 0.85, 0xff7c25);
      } else if (!blocked && dist > 3.0 && dist < 15 && enemy.jumpTimer > 0.42) {
        const dx = enemy.x - enemy.emberFromX;
        const dz = enemy.z - enemy.emberFromZ;
        if (dx * dx + dz * dz > 0.000001) {
          // Launch along the route actually taken by navigation, not through its obstacle.
          aimAshEmber(enemy, dx, dz);
          enemy.jumpState = 'crouch';
          enemy.jumpTimer = 0;
        }
      }
      return;
    }

    if (phase === 'crouch' || phase === 'rushWindup') {
      const rushing = phase === 'rushWindup';
      const k = Math.min(1, enemy.jumpTimer / (rushing ? ASH_EMBER_RUSH_WINDUP : ASH_EMBER_HOP_WINDUP));
      enemy.scaleY = 1 - 0.39 * k;
      enemy.scaleXZ = 1 + 0.24 * k;
      enemy.pitch = -0.24 * k;
      if (k < 1) return;

      enemy.jumpTimer = 0;
      if (rushing) {
        enemy.jumpState = 'rush';
        enemy.emberRushCooldown = 1.45 + Math.random() * 0.65;
        enemy.emberRushHit = false;
        enemy.scaleY = 1.10;
        enemy.scaleXZ = 1.23;
        enemy.pitch = 0.55;
        spawnSparkBurst(enemy.x, enemy.y + 0.30, enemy.z, 14, 'fire');
        spawnWaveRingEffect(enemy.x, groundY, enemy.z, 1.13, 0xffde80);
      } else {
        // This low ballistic hop keeps ground-barrier and ledge checks enabled.
        enemy.jumpState = 'hop';
        enemy.emberMomentum = 1.45;
        enemy.jumpVelocityY = 6.2;
        enemy.scaleY = 1.23;
        enemy.scaleXZ = 0.84;
        if (dist < 35) spawnSparkBurst(enemy.x, enemy.y + 0.35, enemy.z, 8, 'fire');
      }
      return;
    }

    if (phase === 'rush') {
      const k = Math.min(1, enemy.jumpTimer / ASH_EMBER_RUSH_TIME);
      enemy.scaleY = 1.10 - 0.28 * k;
      enemy.scaleXZ = 1.23 - 0.11 * k;
      if (!enemy.emberRushHit && Math.abs(target.y - enemy.y) < 1.4) {
        const dx = enemy.x - enemy.emberFromX;
        const dz = enemy.z - enemy.emberFromZ;
        const lengthSq = dx * dx + dz * dz;
        const tx = target.x - enemy.emberFromX;
        const tz = target.z - enemy.emberFromZ;
        const f = lengthSq > 0 ? Math.max(0, Math.min(1, (tx * dx + tz * dz) / lengthSq)) : 0;
        const hitX = tx - f * dx;
        const hitZ = tz - f * dz;
        const reach = enemy.radius + 0.49;
        if (hitX * hitX + hitZ * hitZ <= reach * reach) {
          enemy.emberRushHit = true;
          ashMobHit(enemy, target, 6);
          spawnSparkBurst(enemy.emberFromX + f * dx, enemy.y + 0.37, enemy.emberFromZ + f * dz, 9, 'fire');
        }
      }
      if (blocked || k >= 1) startAshEmberRoll(enemy, blocked ? 0 : 0.95);
      return;
    }

    if (phase === 'hop') {
      if (blocked) enemy.emberMomentum = 0;
      const gravity = 23;
      const nextY = enemy.y + enemy.jumpVelocityY * dt - 0.5 * gravity * dt * dt;
      enemy.jumpVelocityY -= gravity * dt;
      enemy.y = Math.max(groundY, nextY);
      enemy.pitch = Math.min(0.5, 1.55 * enemy.jumpTimer - 0.30);
      const stretch = Math.min(0.21, Math.abs(enemy.jumpVelocityY) * 0.032);
      enemy.scaleY = 1 + stretch;
      enemy.scaleXZ = 1 - stretch * 0.68;
      if (enemy.jumpVelocityY <= 0 && nextY <= groundY) {
        startAshEmberRoll(enemy, enemy.emberMomentum * 0.79);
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
        enemy.jumpTimer = -Math.random() * 0.30;
        enemy.facingYaw = undefined;
        enemy.pitch = 0;
      }
    }
  },

  die(enemy) {
    const radius = 1.55;
    spawnWaveRingEffect(enemy.x, enemy.y, enemy.z, radius, 0xff9a30);
    spawnSparkBurst(enemy.x, enemy.y + 0.32, enemy.z, 19, 'fire');
    spawnSlagBurst(enemy.x, enemy.y + 0.15, enemy.z, 6, 0.46);
    spawnSmokePuff(enemy.x, enemy.y, enemy.z, 4);
    ashMobBlast(enemy, enemy.x, enemy.y, enemy.z, radius, 5);
  }
};
