const ASH_LEAPER_SLASH_RANGE = 2.4;
const ASH_LEAPER_SLASH_ANGLE = 0.85;
const ASH_LEAPER_LANDING_RANGE = 2.6;
const ASH_LEAPER_RING_RADIUS = 4.1;
const ASH_LEAPER_FLIGHT_TIME = 0.42;

function buildAshLeaper(art) {
  const rock = new THREE.IcosahedronGeometry(1, 0);
  const glass = new THREE.DodecahedronGeometry(1, 0);
  const shard = new THREE.OctahedronGeometry(1, 0);
  const obsidian = 0x19171d;
  const plate = 0x29262e;
  const edge = 0x514955;
  const magma = 0xf4511b;
  const core = 0xffbf63;

  art.part('body', glass, obsidian, [0, 0.91, -0.22], [-0.2, 0.23, 0], [0.49, 0.36, 0.73]);
  art.part('body', rock, plate, [0, 0.91, 0.32], [0.4, 0.1, 0], [0.49, 0.4, 0.5]);
  art.part('body', rock, obsidian, [0, 0.78, -0.66], [-0.2, 0.4, 0.2], [0.37, 0.34, 0.39]);
  art.part('body', rock, magma, [0, 0.72, 0.04], [0, 0, 0], [0.42, 0.27, 0.58], true);

  art.joint('tail', 'body', [0, 0.79, -0.84]);
  art.spike('tail', [0, 0, 0], [-0.12, -0.14, -0.51], 0.18, 0.1, plate, false, 4);
  art.spike('tail', [-0.12, -0.14, -0.51], [-0.25, 0.02, -0.91], 0.105, 0, edge, false, 4);
  art.spike('tail', [-0.07, -0.01, -0.3], [-0.15, 0.15, -0.57], 0.084, 0, plate, false, 4);

  for (const [i, [x, y, z, length, width, lean]] of [
    [0.06, 1.23, 0.42, 0.32, 0.16, -0.19],
    [-0.11, 1.28, 0.2, 0.58, 0.21, 0.23],
    [0.13, 1.3, 0.01, 0.52, 0.18, -0.25],
    [-0.04, 1.28, -0.29, 0.53, 0.23, 0.25],
    [-0.16, 1.14, -0.51, 0.37, 0.16, 0.4],
    [0.09, 1.03, -0.75, 0.33, 0.14, -0.24]
  ].entries()) {
    art.part('body', shard, i % 2 ? plate : edge, [x, y, z], [-0.59, i * 0.23, lean], [width * 0.57, length, width]);
  }

  art.joint('head', 'body', [0, 0.92, 0.54]);
  art.part('head', glass, obsidian, [0, 0.025, 0.14], [0.25, 0.13, 0], [0.35, 0.245, 0.36]);
  art.part('head', rock, plate, [0, -0.091, 0.38], [0.28, 0, 0], [0.254, 0.136, 0.238]);
  art.part('head', rock, magma, [0, -0.151, 0.34], [0.16, 0, 0], [0.245, 0.07, 0.27], true);
  art.part('head', rock, core, [0, -0.169, 0.475], [0.16, 0, 0], [0.177, 0.045, 0.127], true);
  art.joint('jaw', 'head', [0, -0.124, 0.078]);
  art.part('jaw', glass, plate, [0, -0.12, 0.263], [0.22, 0, 0], [0.24, 0.069, 0.252]);

  const legs = [];
  for (const side of [-1, 1]) {
    const sx = x => side * x;
    const sideName = side < 0 ? 'Left' : 'Right';
    art.spike('head', [sx(0.322), 0.006, 0.169], [sx(0.224), -0.066, 0.395], 0.043, 0.009, core, true, 3);
    art.spike('head', [sx(0.293), 0.072, 0.12], [sx(0.22), -0.016, 0.424], 0.075, 0.024, edge, false, 4);
    art.spike('head', [sx(0.195), 0.13, 0.043], [sx(0.34), 0.31, -0.212], 0.118, 0, obsidian, false, 4);
    for (let tooth = 0; tooth < 3; tooth++) {
      const z = tooth * 0.103;
      art.spike('head', [sx(0.21 - tooth * 0.021), -0.113, 0.318 + z], [sx(0.202 - tooth * 0.029), -0.237, 0.332 + z], 0.047 - tooth * 0.008, 0, edge, false, 3);
      art.spike('jaw', [sx(0.211 - tooth * 0.026), -0.093, 0.197 + z], [sx(0.194 - tooth * 0.025), -0.021, 0.21 + z], 0.034 - tooth * 0.005, 0, edge, false, 3);
    }
    art.part('body', rock, edge, [sx(0.408), 1.024, 0.3], [0.49, side * 0.35, -side * 0.39], [0.23, 0.25, 0.35]);
    art.spike('body', [sx(0.429), 0.835, 0.21], [sx(0.398), 0.752, -0.45], 0.037, 0.018, magma, true, 3);
    art.spike('body', [sx(0.4), 0.87, -0.29], [sx(0.385), 0.73, -0.65], 0.035, 0.012, core, true, 3);

    for (const front of [true, false]) {
      const hip = `${front ? 'fore' : 'hind'}${sideName}`;
      const shin = `${hip}Shin`;
      legs.push({ hip, shin, side, front });
      art.joint(hip, 'body', [sx(front ? 0.39 : 0.37), front ? 0.9 : 0.77, front ? 0.38 : -0.6]);
      const knee = front ? [sx(0.19), -0.32, 0.23] : [sx(0.3), -0.18, 0.37];
      const ankle = front ? [sx(0.08), -0.489, 0.027] : [sx(0.06), -0.473, -0.37];
      art.spike(hip, [0, 0.1, -0.06], knee, front ? 0.196 : 0.34, 0.129, obsidian, false, 4);
      art.part(hip, rock, plate, front ? [sx(0.108), -0.135, 0.128] : [sx(0.128), 0.01, 0.148],
        [front ? -0.48 : -0.73, side * 0.18, side * 0.17], front ? [0.195, 0.244, 0.22] : [0.316, 0.324, 0.432]);
      if (!front) {
        art.part(hip, shard, edge, [sx(0.208), 0.246, -0.025], [-0.8, side * 0.3, -side * 0.34], [0.135, 0.31, 0.18]);
        art.spike(hip, [sx(0.372), 0.127, 0.087], [sx(0.378), -0.105, 0.31], 0.027, 0.011, magma, true, 3);
      }
      art.joint(shin, hip, knee);
      art.part(shin, rock, edge, [0, 0, 0], [0.34, side * 0.41, -side * 0.23], [0.158, 0.164, 0.16]);
      art.spike(shin, [0, 0, 0], ankle, 0.147, 0.065, plate, false, 4);
      art.part(shin, glass, obsidian, ankle, [0.15, side * 0.16, 0], [0.173, 0.086, 0.119]);
      for (let toe = -1; toe <= 1; toe++) {
        const knuckle = [ankle[0] + toe * 0.072, ankle[1] - 0.013, ankle[2] + 0.064];
        const bend = [ankle[0] + toe * 0.105, ankle[1] - 0.017, ankle[2] + (front ? 0.206 : 0.179)];
        const tip = [ankle[0] + toe * 0.126, ankle[1] - 0.065, ankle[2] + (front ? 0.39 : 0.285) - 0.036 * Math.abs(toe)];
        art.spike(shin, knuckle, bend, 0.049, 0.032, edge, false, 3);
        art.spike(shin, bend, tip, 0.034, 0, 0x71616d, false, 3);
      }
    }
  }

  const ashLeaperScale = typeof getMobModelScale === 'function' ? getMobModelScale('ash', 'l') : MOB_MODEL_SCALE.l;
  const arcEnd = ASH_LEAPER_SLASH_RANGE / ashLeaperScale;
  const arcStart = -Math.PI / 2 - ASH_LEAPER_SLASH_ANGLE;
  const arcLength = 2 * ASH_LEAPER_SLASH_ANGLE;
  const warning = new THREE.RingGeometry(arcEnd - 0.085, arcEnd, 18, 1, arcStart, arcLength);
  warning.rotateX(-Math.PI / 2);
  art.joint('slashTell', null, [0, 0.054, 0]);
  art.part('slashTell', warning, 0xd2472f, [0, 0, 0], [0, 0, 0], [1, 1, 1], true);
  art.joint('slashArc', null, [0, 0.61, 0]);
  for (let i = 0; i < 3; i++) {
    const outer = arcEnd - 0.16 * i;
    const crescent = new THREE.RingGeometry(outer - 0.105, outer, 16, 1, arcStart + 0.16 * i, arcLength - 0.18 * i);
    crescent.rotateX(-Math.PI / 2);
    art.part('slashArc', crescent, [0xff8266, 0xffba8a, 0xd95540][i], [0, 0.12 * i, 0], [0, 0, 0.1], [1, 1, 1], true);
  }

  return (joints, pose) => {
    const windup = Math.max(0, -pose.attack);
    const cut = Math.max(0, pose.attack);
    const lift = Math.max(0, pose.jump);
    const coil = Math.max(0, -pose.jump);
    const slashSide = pose.gait === -1 ? -1 : 1; // Чередование левой и правой лапы в серии «Обсидиановый разрез»
    const sway = Math.sin(pose.time * 1.9);
    joints.body.position.y = -0.225 * coil + 0.04 * lift + 0.032 * Math.abs(pose.stride);
    joints.body.rotation.x = 0.08 * coil - 0.16 * lift - 0.16 * windup + 0.14 * cut;
    joints.body.rotation.y = slashSide * (0.38 * windup - 0.56 * cut); // Доворот корпуса на ~30–45°
    joints.body.rotation.z = slashSide * (0.10 * windup - 0.16 * cut);
    joints.head.rotation.x = 0.13 * coil - 0.13 * lift - 0.075 * pose.stride;
    joints.jaw.rotation.x = 0.08 + 0.05 * sway + 0.29 * coil + 0.28 * cut;
    joints.tail.rotation.y = 0.14 * sway - 0.25 * pose.stride + slashSide * 0.22 * windup;
    joints.tail.rotation.x = 0.18 * lift - 0.26 * coil;
    for (const { hip, shin, side, front } of legs) {
      const step = pose.stride * side * (front ? 1 : -1);
      const slashing = front && side === slashSide;
      joints[hip].rotation.x = (front ? -0.43 : 0.73) * lift - (front ? 0.5 : 0.63) * coil + 0.24 * step - (slashing ? 0.72 * windup + 0.40 * cut : 0);
      joints[hip].rotation.y = slashing ? side * (0.52 * windup - 0.85 * cut) : 0;
      joints[hip].rotation.z = side * (0.08 * lift - 0.12 * coil);
      joints[shin].rotation.x = (front ? -0.27 : 0.41) * coil + (front ? 0.44 : -0.67) * lift + 0.16 * Math.max(0, step);
    }
    joints.slashTell.visible = windup > 0;
    joints.slashArc.visible = cut > 0.45;
    joints.slashArc.scale.x = slashSide;
    joints.slashArc.rotation.y = slashSide * 0.55 * (cut - 1);
  };
}

function ashLeaperAim(enemy, target, distance, flightTime = ASH_LEAPER_FLIGHT_TIME) {
  const yaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
  enemy.facingYaw = yaw;
  enemy.leaperVX = Math.sin(yaw) * distance / flightTime;
  enemy.leaperVZ = Math.cos(yaw) * distance / flightTime;
}

function ashLeaperMarkLanding(enemy, groundY, duration, radius = ASH_LEAPER_LANDING_RANGE) {
  const x = enemy.x + enemy.leaperVX * duration;
  const z = enemy.z + enemy.leaperVZ * duration;
  const ground = getGroundHeightAt(x, groundY, z);
  if (ground > state.lavaY + 0.3 && Math.abs(ground - groundY) < 1.2) {
    spawnWaveRingEffect(x, ground, z, radius, 0xe85926);
  }
}

function ashLeaperDoSlashHit(enemy) {
  const ux = Math.sin(enemy.facingYaw);
  const uz = Math.cos(enemy.facingYaw);
  const cone = Math.cos(ASH_LEAPER_SLASH_ANGLE);
  for (const unit of getLivingPlayers()) {
    const dx = unit.x - enemy.x;
    const dz = unit.z - enemy.z;
    const distance = Math.hypot(dx, dz);
    if (distance <= ASH_LEAPER_SLASH_RANGE && dx * ux + dz * uz >= distance * cone &&
        Math.abs(unit.y - enemy.y) < 1.55 &&
        !isArenaBarrierAt(enemy.x + dx * 0.5, enemy.y, enemy.z + dz * 0.5)) {
      ashMobHit(enemy, unit, 10);
      ashMobPushUnit(unit, enemy.x, enemy.z, 2.8, 0);
    }
  }
  spawnSparkBurst(enemy.x + ux * 1.15, enemy.y + 0.42, enemy.z + uz * 1.15, 11, 'fire');
}

function ashLeaperLand(enemy, groundY, dist, withFireRing) {
  enemy.y = groundY;
  enemy.jumpState = withFireRing ? 'ring-land' : 'land';
  enemy.jumpTimer = 0;
  enemy.jumpPose = -0.92;
  enemy.pitch = 0;
  enemy.roll = 0;
  enemy.attackCooldown = withFireRing ? 1.55 : 1.05;
  if (groundY <= state.lavaY + 0.3) return;
  if (withFireRing) {
    // Усиленное приземление: расходящееся огненное кольцо высотой по колено (~4.1 м), которое можно перепрыгнуть!
    spawnAshFireRing(enemy, enemy.x, groundY, enemy.z, ASH_LEAPER_RING_RADIUS, 7.6, 14);
    spawnFireLandingRing(enemy.x, groundY, enemy.z);
    spawnSparkBurst(enemy.x, groundY, enemy.z, 28, 'land');
    spawnSmokePuff(enemy.x, groundY, enemy.z, 10);
    if (dist < 14) triggerScreenShake(0.24);
  } else {
    ashMobBlast(enemy, enemy.x, groundY, enemy.z, 1.85, 9, { knockback: 3.4 });
    spawnWaveRingEffect(enemy.x, groundY, enemy.z, 1.85, 0xff7427);
    spawnSparkBurst(enemy.x, groundY, enemy.z, 16, 'land');
    spawnSmokePuff(enemy.x, groundY, enemy.z, 6);
  }
}

const ASH_LEAPER = {
  hp: 27,
  speed: 5.3,
  radius: 0.73,

  init(enemy) {
    enemy.leaperVX = 0;
    enemy.leaperVZ = 0;
    enemy.leaperPrevHp = enemy.hp;
    enemy.leaperLungeHit = false;
    enemy.leaperHighRing = false;
    enemy.leaperRingCooldown = 2.6 + Math.random() * 1.4;
    enemy.attackPose = 0;
    enemy.jumpPose = 0;
    enemy.gaitPhase = 1;
    enemy.pitch = 0;
    enemy.roll = 0;
  },

  move(enemy, target, dt, motion) {
    const st = enemy.jumpState;
    if (st === 'idle') {
      if (motion.distance < 1.4 && Math.abs(target.y - enemy.y) < 1.55) {
        motion.vx = motion.vz = 0;
        motion.navigate = false;
      }
      return;
    }
    motion.navigate = false;
    motion.vx = 0;
    motion.vz = 0;
    if (st === 'disengage') {
      const k = Math.max(0, 1 - enemy.jumpTimer / 0.34);
      motion.vx = enemy.leaperVX * k;
      motion.vz = enemy.leaperVZ * k;
      return;
    }
    if (st !== 'lunge') return;

    const time = Math.min(dt, Math.max(0, enemy.leaperDuration - enemy.jumpTimer));
    enemy.leaperStartX = enemy.x;
    enemy.leaperStartZ = enemy.z;
    enemy.leaperStepX = enemy.leaperVX * time;
    enemy.leaperStepZ = enemy.leaperVZ * time;
    const nextX = enemy.x + enemy.leaperStepX;
    const nextZ = enemy.z + enemy.leaperStepZ;
    if (enemy.leaperStepX && !isArenaBarrierAt(nextX, enemy.leaperGroundY, enemy.z)) {
      motion.vx = enemy.leaperStepX / dt;
    }
    if (enemy.leaperStepZ && !isArenaBarrierAt(motion.vx ? nextX : enemy.x, enemy.leaperGroundY, nextZ)) {
      motion.vz = enemy.leaperStepZ / dt;
    }
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const hpDrop = (enemy.leaperPrevHp ?? enemy.hp) - enemy.hp;
    enemy.leaperPrevHp = enemy.hp;
    enemy.leaperRingCooldown -= dt;

    // Реакция на урон: сбивание в воздухе -> переворот и оглушение на 0.72 с; на земле -> срыв сжатия
    if (hpDrop > 0.05) {
      if (enemy.jumpState === 'lunge' || enemy.jumpState === 'wallCling') {
        enemy.jumpState = 'airStun';
        enemy.jumpTimer = 0;
        enemy.leaperVX = enemy.leaperVZ = 0;
        spawnSparkBurst(enemy.x, enemy.y + 0.5, enemy.z, 12, 'land');
      } else if (enemy.jumpState === 'spring' && hpDrop >= enemy.maxHp * 0.14) {
        enemy.jumpState = 'idle';
        enemy.jumpTimer = 0;
        enemy.jumpPose = 0;
        enemy.attackCooldown = 0.55;
      }
    }

    if (enemy.jumpState !== 'lunge' && enemy.jumpState !== 'wallCling') ashMobGround(enemy, groundY, dt);
    if (enemy.jumpState !== 'idle') enemy.jumpTimer += dt;

    switch (enemy.jumpState) {
      case 'airStun': {
        const k = Math.min(1, enemy.jumpTimer / 0.72);
        enemy.pitch = Math.PI * (1 - k) * 0.75;
        enemy.roll = Math.sin(k * Math.PI * 3) * 0.42 * (1 - k);
        enemy.jumpPose = -0.65 * (1 - k);
        if (k >= 1) {
          enemy.jumpState = 'idle';
          enemy.pitch = 0;
          enemy.roll = 0;
          enemy.facingYaw = undefined;
        }
        break;
      }
      case 'idle':
        enemy.pitch *= Math.max(0, 1 - 10 * dt);
        enemy.roll *= Math.max(0, 1 - 10 * dt);
        if (enemy.attackCooldown > 0 || Math.abs(target.y - enemy.y) > 2.2) break;
        if (dist <= ASH_LEAPER_SLASH_RANGE) {
          // Серия «Обсидиановый разрез» (левая -> правая лапа -> отскок)
          ashLeaperAim(enemy, target, 0);
          enemy.gaitPhase = -1;
          enemy.jumpState = 'slash1-windup';
          enemy.jumpTimer = 0;
          enemy.attackPose = -0.05;
        } else if (dist >= 3.8 && dist <= 9.8 && groundY > state.lavaY + 0.3) {
          // Пружинящий наскок (или высокий прыжок с Огненным кольцом по кулдауну)
          enemy.leaperHighRing = enemy.leaperRingCooldown <= 0 && dist >= 4.4;
          const dur = enemy.leaperHighRing ? 0.62 : ASH_LEAPER_FLIGHT_TIME;
          // Настильный бросок проходит сквозь точку цели (+1.4 м за спину)
          ashLeaperAim(enemy, target, enemy.leaperHighRing ? dist : Math.min(9.5, dist + 1.4), dur);
          enemy.leaperDuration = dur;
          enemy.jumpState = 'spring';
          enemy.jumpTimer = 0;
          enemy.jumpPose = -0.05;
          ashLeaperMarkLanding(enemy, groundY, dur, enemy.leaperHighRing ? ASH_LEAPER_RING_RADIUS : ASH_LEAPER_LANDING_RANGE);
        }
        break;
      case 'spring': {
        const k = Math.min(1, enemy.jumpTimer / 0.34);
        enemy.jumpPose = -k;
        if (k < 1) break;
        enemy.jumpState = 'lunge';
        enemy.jumpTimer = 0;
        enemy.leaperGroundY = groundY;
        enemy.leaperStartY = enemy.y;
        enemy.leaperRebounded = false;
        enemy.leaperLungeHit = false;
        spawnSparkBurst(enemy.x, enemy.y + 0.65, enemy.z, 11, 'takeoff');
        break;
      }
      case 'wallCling': {
        // Фиксация на стене (~0.20 с) -> прицельный отскок в арену (часто с Огненным кольцом!)
        const k = Math.min(1, enemy.jumpTimer / 0.20);
        enemy.jumpPose = -0.95;
        enemy.pitch = -0.45 * (1 - k);
        if (k < 1) break;
        enemy.jumpState = 'lunge';
        enemy.jumpTimer = 0;
        enemy.pitch = 0;
        enemy.leaperRebounded = true;
        enemy.leaperLungeHit = false;
        enemy.leaperHighRing = true;
        enemy.leaperRingCooldown = 3.8;
        const reboundDist = Math.max(3.2, Math.min(7.5, dist));
        enemy.leaperDuration = 0.52;
        ashLeaperAim(enemy, target, reboundDist, enemy.leaperDuration);
        enemy.leaperStartY = Math.max(enemy.y, groundY + 0.6);
        spawnSparkBurst(enemy.x, enemy.y + 0.45, enemy.z, 14, 'takeoff');
        ashLeaperMarkLanding(enemy, groundY, enemy.leaperDuration, ASH_LEAPER_RING_RADIUS);
        break;
      }
      case 'lunge': {
        if (dist >= 15) enemy.groundY = groundY = getGroundHeightAt(enemy.x, enemy.leaperGroundY, enemy.z);
        let hitX = Math.abs(enemy.x - enemy.leaperStartX - enemy.leaperStepX) > 0.001;
        let hitZ = Math.abs(enemy.z - enemy.leaperStartZ - enemy.leaperStepZ) > 0.001;
        if (groundY <= state.lavaY + 0.3 || Math.abs(groundY - enemy.leaperGroundY) > 0.75) {
          enemy.x = enemy.leaperStartX;
          enemy.z = enemy.leaperStartZ;
          enemy.groundY = groundY = enemy.leaperGroundY;
          hitX = hitZ = true;
        }
        enemy.leaperGroundY = groundY;
        if (blocked || hitX || hitZ) {
          if (!enemy.leaperRebounded) {
            // Зацеп всеми четырьмя лапами за стену/колонну на 0.20 с и новый бросок!
            enemy.jumpState = 'wallCling';
            enemy.jumpTimer = 0;
            enemy.leaperVX = enemy.leaperVZ = 0;
            spawnSparkBurst(enemy.x, enemy.y + 0.42, enemy.z, 14, 'fire');
            spawnSlagBurst(enemy.x, groundY, enemy.z, 4, 0.52);
            break;
          } else {
            enemy.leaperVX = enemy.leaperVZ = 0;
          }
        }
        // Сквозной удар когтями при пролёте через цель в Пружинящем наскоке
        if (!enemy.leaperLungeHit && !enemy.leaperHighRing && Math.abs(target.y - enemy.y) < 1.5) {
          const dSq = (target.x - enemy.x) ** 2 + (target.z - enemy.z) ** 2;
          if (dSq <= (enemy.radius + 0.72) ** 2) {
            enemy.leaperLungeHit = true;
            ashMobHit(enemy, target, 10);
            ashMobPushUnit(target, enemy.x, enemy.z, 3.6, 0);
            spawnSparkBurst(target.x, target.y + 0.65, target.z, 10, 'fire');
          }
        }
        const k = Math.min(1, enemy.jumpTimer / enemy.leaperDuration);
        const height = enemy.leaperHighRing ? 2.55 : 0.85;
        // При Огненном кольце на второй половине траектории ускоренно пикирует вниз
        const arc = enemy.leaperHighRing && k > 0.5
          ? 4 * k * (1 - k) * (1 - (k - 0.5) * 0.55)
          : 4 * k * (1 - k);
        enemy.y = Math.max(groundY, enemy.leaperStartY + (groundY - enemy.leaperStartY) * k + height * arc);
        enemy.pitch = enemy.leaperHighRing && k > 0.48 ? 0.52 * ((k - 0.48) / 0.52) : 0;
        enemy.jumpPose = Math.max(0.25, 1 - 1.15 * k);
        if (k === 1) {
          if (enemy.leaperHighRing) enemy.leaperRingCooldown = 4.2;
          ashLeaperLand(enemy, groundY, dist, enemy.leaperHighRing);
        }
        break;
      }
      case 'slash1-windup': {
        const k = Math.min(1, enemy.jumpTimer / 0.28);
        enemy.attackPose = -k;
        if (k < 1) break;
        enemy.jumpState = 'slash1';
        enemy.jumpTimer = 0;
        enemy.attackPose = 1;
        ashLeaperDoSlashHit(enemy);
        break;
      }
      case 'slash1':
        enemy.attackPose = Math.max(0, 1 - enemy.jumpTimer / 0.16);
        if (enemy.jumpTimer >= 0.16) {
          // Второй быстрый взмах правой лапой с доворотом корпуса
          ashLeaperAim(enemy, target, 0);
          enemy.gaitPhase = 1;
          enemy.jumpState = 'slash2-windup';
          enemy.jumpTimer = 0;
          enemy.attackPose = -0.1;
        }
        break;
      case 'slash2-windup': {
        const k = Math.min(1, enemy.jumpTimer / 0.20);
        enemy.attackPose = -k;
        if (k < 1) break;
        enemy.jumpState = 'slash2';
        enemy.jumpTimer = 0;
        enemy.attackPose = 1;
        ashLeaperDoSlashHit(enemy);
        break;
      }
      case 'slash2':
        enemy.attackPose = Math.max(0, 1 - enemy.jumpTimer / 0.20);
        if (enemy.jumpTimer >= 0.20) {
          // После связки отскакивает назад/вбок, чтобы не зависать в клинче
          const awayX = enemy.x - target.x;
          const awayZ = enemy.z - target.z;
          const d = Math.hypot(awayX, awayZ) || 1;
          const side = Math.random() < 0.5 ? -1 : 1;
          enemy.leaperVX = ((awayX / d) * 0.82 - (awayZ / d) * side * 0.57) * 7.8;
          enemy.leaperVZ = ((awayZ / d) * 0.82 + (awayX / d) * side * 0.57) * 7.8;
          enemy.jumpState = 'disengage';
          enemy.jumpTimer = 0;
          enemy.attackCooldown = 0.85;
          spawnSparkBurst(enemy.x, groundY + 0.12, enemy.z, 7, 'takeoff');
        }
        break;
      case 'disengage': {
        const k = Math.min(1, enemy.jumpTimer / 0.34);
        enemy.jumpPose = 0.55 * Math.sin(k * Math.PI);
        if (k >= 1) {
          enemy.jumpState = 'idle';
          enemy.jumpPose = 0;
          enemy.facingYaw = undefined;
        }
        break;
      }
      case 'land':
        enemy.jumpPose = -0.88 * Math.max(0, 1 - enemy.jumpTimer / 0.38);
        if (enemy.jumpTimer >= 0.38) {
          enemy.jumpState = 'idle';
          enemy.facingYaw = undefined;
        }
        break;
      case 'ring-land':
        // Уязвимая низкая стойка ~0.88 с после Огненного кольца — главное окно для контратаки
        enemy.jumpPose = -0.92 * Math.max(0, 1 - enemy.jumpTimer / 0.88);
        if (enemy.jumpTimer >= 0.88) {
          enemy.jumpState = 'idle';
          enemy.facingYaw = undefined;
        }
        break;
    }
  },

  die(enemy) {
    // Предсмертная задержка (~0.28 с) -> осколочный взрыв среднего радиуса (3.0 м) с отбрасыванием
    spawnSparkBurst(enemy.x, enemy.y + 0.38, enemy.z, 12, 'fire');
    spawnSmokePuff(enemy.x, enemy.y, enemy.z, 5);
    spawnAshDelayedDetonation(enemy, enemy.x, enemy.y, enemy.z, 0.28, 3.0, 11, {
      knockback: 6.5,
      color: 0xff5b26,
      shards: true,
      sparks: 30
    });
  }
};
