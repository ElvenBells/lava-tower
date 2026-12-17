const VOID_LEAPER_MAUL_FRONT = 0.92;
const VOID_LEAPER_MAUL_RADIUS = 1.21;
const VOID_LEAPER_MAUL_TELL = 0.43;
const VOID_LEAPER_MAUL_RECOVERY = 0.36;
const VOID_LEAPER_POUNCE_RADIUS = 2.55;
const VOID_LEAPER_COIL = 0.62;
const VOID_LEAPER_BLINK = VOID_LEAPER_COIL + 0.28;
const VOID_LEAPER_IMPACT = VOID_LEAPER_BLINK + 0.29;
const VOID_LEAPER_LIFT = { lift: 0.78 };

function buildVoidLeaper(art) {
  const black = 0x130e1c;
  const armor = 0x30223f;
  const ridge = 0x5c4375;
  const darkViolet = 0x36204c;
  const violet = 0x9d60d9;
  const glimmer = 0xe8b9ff;
  const pupil = 0xffecff;
  const oval = new THREE.SphereGeometry(1, 16, 10);
  const mote = new THREE.OctahedronGeometry(1);
  const shell = (joint, color, position, scale, rotation, glow = false) =>
    art.part(joint, oval, color, position, rotation, scale, glow);

  // Thin, asymmetrical shadow wisps unfurl from the shoulders and rump.
  const ribbon = (joint, points, width, color, layer) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const positions = [], indices = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const point = curve.getPoint(t);
      const w = width * (0.3 + 0.7 * Math.sin(Math.PI * t)) * (1 - t) + 0.002;
      positions.push(point.x - w, point.y - w * 0.35, point.z,
        point.x, point.y + w * 0.2, point.z,
        point.x + w, point.y - w * 0.35, point.z);
      if (i) {
        const a = i * 3 - 3;
        indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3,
          a + 1, a + 2, a + 4, a + 2, a + 5, a + 4);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    art.part(joint, geometry, color, undefined, undefined, undefined, layer);
  };

  art.joint('trunk', 'body', [0, 1.07, 0]);
  shell('trunk', black, [0, -0.06, -0.16], [0.29, 0.23, 0.75], [0.13, 0, 0]);
  shell('trunk', armor, [0, 0.15, 0.29], [0.37, 0.32, 0.5], [-0.11, 0, 0]);
  shell('trunk', black, [0, -0.053, 0.37], [0.31, 0.21, 0.39]);
  shell('trunk', armor, [0, 0.015, -0.64], [0.3, 0.25, 0.32], [0.2, 0, 0]);
  shell('trunk', ridge, [0, 0.35, 0.21], [0.135, 0.114, 0.51], [-0.02, 0, 0]);

  art.joint('head', 'trunk', [0, 0.16, 0.55]);
  shell('head', black, [0, -0.044, 0.24], [0.297, 0.216, 0.32], [0.26, 0, 0]);
  shell('head', armor, [0, 0.06, 0.27], [0.285, 0.197, 0.32], [0.16, 0, 0]);
  shell('head', ridge, [0, 0.116, 0.389], [0.154, 0.11, 0.23], [0.27, 0, 0]);
  shell('head', black, [0, -0.08, 0.486], [0.167, 0.113, 0.201], [0.05, 0, 0]);
  art.joint('jaw', 'head', [0, -0.134, 0.22]);
  shell('jaw', armor, [0, -0.055, 0.213], [0.153, 0.066, 0.218], [0.1, 0, 0]);
  shell('jaw', darkViolet, [0, -0.008, 0.25], [0.116, 0.038, 0.169]);

  const legs = [], wisps = [];
  for (const side of [-1, 1]) {
    const flank = side < 0 ? 'Left' : 'Right';
    for (const [x, y, z, width, height, turn] of [
      [0.162, 0.091, 0.52, 0.056, 0.041, 0.57],
      [0.244, 0.025, 0.436, 0.044, 0.032, 0.91]
    ]) {
      const tilt = [0.04, side * turn, side * 0.29];
      shell('head', black, [side * x, y, z], [width * 1.5, height * 1.5, 0.028], tilt);
      shell('head', violet, [side * (x + 0.012), y, z + 0.02], [width, height, 0.018], tilt, true);
      shell('head', pupil, [side * (x + 0.017), y + 0.004, z + 0.034], [width * 0.53, height * 0.67, 0.013], tilt, true);
    }
    art.spike('head', [side * 0.114, -0.136, 0.574], [side * 0.11, -0.248, 0.59], 0.024, 0, ridge);
    art.spike('head', [side * 0.229, 0.096, 0.237], [side * 0.346, 0.167, -0.16], 0.064, 0.009, armor, false, 8);

    shell('trunk', ridge, [side * 0.272, 0.167, 0.36], [0.126, 0.229, 0.287], [-0.32, 0, side * 0.44]);
    shell('trunk', armor, [side * 0.246, 0.058, -0.49], [0.122, 0.17, 0.3], [0.25, 0, side * -0.48]);
    for (const front of [true, false]) {
      const leg = (front ? 'fore' : 'hind') + flank;
      const shin = leg + 'Shin';
      const knee = [side * 0.094, front ? -0.54 : -0.44, front ? -0.17 : 0.29];
      const hock = [side * 0.058, front ? -0.38 : -0.39, front ? 0.103 : -0.39];
      const paw = [side * 0.09, front ? -0.59 : -0.595, front ? 0.178 : -0.41];
      art.joint(leg, 'trunk', [side * 0.264, front ? 0.11 : 0.022, front ? 0.407 : -0.59]);
      art.spike(leg, [0, 0, 0], knee, front ? 0.113 : 0.146, 0.068, black, false, 9);
      shell(leg, armor, [side * 0.043, -0.17, front ? -0.042 : 0.117],
        [0.13, front ? 0.245 : 0.23, front ? 0.119 : 0.165], [front ? 0.24 : -0.57, 0, side * 0.19]);
      shell(leg, ridge, knee, [0.08, 0.087, 0.09]);
      art.joint(shin, leg, knee);
      art.spike(shin, [0, 0, 0], hock, 0.071, 0.046, armor, false, 8);
      art.spike(shin, hock, paw, 0.049, 0.041, ridge, false, 8);
      shell(shin, black, [paw[0], paw[1], paw[2] + 0.046], [0.098, 0.055, 0.125]);
      for (let toe = -1; toe <= 1; toe++) {
        const x = paw[0] + toe * 0.055;
        art.spike(shin, [x, paw[1], paw[2] + 0.106], [x + toe * 0.023, paw[1] - 0.018, paw[2] + 0.245],
          0.024, 0, ridge, false, 6);
      }
      legs.push({ leg, shin, side, front });
    }

    for (let i = 0; i < 3; i++) {
      const joint = 'wisp' + flank + i;
      const flare = 0.28 + i * 0.115;
      const length = 1.42 - i * 0.13;
      art.joint(joint, 'trunk', [side * (0.105 + i * 0.088), 0.35 - i * 0.065, 0.43 - i * 0.28]);
      ribbon(joint, [[0, 0, 0], [side * 0.08, 0.28, -0.24], [side * flare * 0.74, 0.36, -0.54],
        [side * flare, 0.25 - i * 0.12, -0.88], [side * flare * 1.32, 0.27 - i * 0.09, -length]],
      0.13, i === 0 ? darkViolet : black, i === 2 ? 'veil' : false);
      ribbon(joint, [[0, 0.025, -0.13], [side * 0.12, 0.27, -0.42], [side * flare, 0.34, -0.71],
        [side * flare * 1.42, 0.35 - i * 0.06, -length - 0.26]], 0.076, violet, 'veil');
      const size = 0.027 - i * 0.005;
      art.part(joint, mote, i ? violet : glimmer, [side * flare * 1.51, 0.32 - i * 0.08, -length - 0.29],
        [0.92, 0.65, 0.28], [size, size, size * 3], true);
      wisps.push({ joint, side, phase: i * 1.19 + side * 0.62 });
    }
  }

  art.joint('tail', 'trunk', [0, 0.088, -0.78]);
  ribbon('tail', [[0, 0, 0], [-0.14, 0.12, -0.29], [-0.18, 0.25, -0.59],
    [0.14, 0.21, -0.91], [0.27, 0.13, -1.34]], 0.16, darkViolet, false);
  ribbon('tail', [[0, 0.01, -0.09], [-0.14, 0.16, -0.38], [-0.11, 0.32, -0.73],
    [0.24, 0.29, -1.02], [0.44, 0.19, -1.53]], 0.085, violet, 'veil');

  const voidLeaperScale = typeof getMobModelScale === 'function' ? getMobModelScale('void', 'l') : MOB_MODEL_SCALE.l;
  const near = VOID_LEAPER_MAUL_FRONT / voidLeaperScale;
  const radius = VOID_LEAPER_MAUL_RADIUS / voidLeaperScale;
  const tell = new THREE.RingGeometry(radius - 0.045, radius, 14, 1, -2.47, 1.79).rotateX(-Math.PI / 2);
  art.joint('maulTell', null, [0, 0.066, near]);
  art.part('maulTell', tell, 0xb86bf4, undefined, undefined, undefined, true);
  art.joint('maulRakes', null, [0, 0.46, near]);
  const rake = new THREE.RingGeometry(0.91, 0.97, 18, 1, -1.27, 2.35);
  for (let i = -1; i <= 1; i++) {
    art.part('maulRakes', rake, i === 0 ? glimmer : violet, [i * 0.16, 0.24 - i * 0.13, 0.14],
      [-0.29, 1.1, -0.72], [0.84, 0.7, 1], true);
  }

  return (joints, pose) => {
    const air = Math.max(0, pose.jump), coil = Math.max(0, -pose.jump);
    const gape = Math.max(0, -pose.attack), rake = Math.max(0, pose.attack);
    const gait = pose.stride * Math.max(0, 1 - coil - air - gape - rake);
    const float = 0.017 * Math.sin(pose.time * 4.2);
    joints.trunk.position.y = 1.07 + float - 0.43 * coil + 0.11 * air + 0.052 * Math.abs(gait) + 0.14 * gape - 0.13 * rake;
    joints.trunk.position.z = -0.16 * coil - 0.11 * gape + 0.36 * rake;
    joints.trunk.scale.setScalar(1 - 2.5 * Math.max(0, air - 0.8));
    joints.trunk.rotation.x = 0.12 * coil - 0.29 * air - 0.24 * gape + 0.19 * rake + 0.05 * gait;
    joints.trunk.rotation.z = gait * 0.06;
    joints.head.rotation.x = -0.23 * coil + 0.21 * air - 0.13 * gape + 0.23 * rake;
    joints.jaw.rotation.x = 0.035 + 0.38 * gape + 0.23 * rake + 0.15 * coil;
    joints.tail.rotation.y = 0.25 * Math.sin(pose.time * 4.1) - 0.33 * gait;
    joints.tail.rotation.x = 0.24 * coil - 0.19 * air;
    for (const { leg, shin, side, front } of legs) {
      const stride = gait * side * (front ? 1 : -1);
      joints[leg].rotation.x = 0.53 * stride + (front ? -0.62 : 0.74) * air +
        (front ? 0.48 : -0.72) * coil + (front ? -0.78 * gape + 0.52 * rake : 0.27 * gape - 0.35 * rake);
      joints[leg].rotation.z = side * (0.13 * coil - 0.19 * air + (front ? 0.26 * gape - 0.16 * rake : 0));
      joints[shin].rotation.x = -0.46 * stride + (front ? 0.98 : -1.04) * air +
        (front ? -0.91 : 0.88) * coil + (front ? 0.81 * gape - 0.43 * rake : 0);
    }
    for (const { joint, side, phase } of wisps) {
      joints[joint].rotation.x = 0.22 * Math.sin(pose.time * 5.3 + phase) - 0.32 * air + 0.2 * coil;
      joints[joint].rotation.y = 0.17 * Math.sin(pose.time * 3.7 + phase) + side * (0.2 * coil + 0.11 * pose.pulse);
    }
    joints.maulTell.visible = gape > 0.12;
    joints.maulRakes.visible = rake > 0.34;
    joints.maulRakes.rotation.x = 0.78 * (1 - rake);
  };
}

function voidLeaperClear(enemy) {
  enemy.jumpState = 'idle';
  enemy.jumpTimer = 0;
  enemy.facingYaw = undefined;
  enemy.attackPose = enemy.jumpPose = enemy.pulsePose = 0;
}

function voidLeaperLandingGround(enemy, x, z, groundY) {
  const margin = state.lavaY + 0.25;
  if (groundY <= margin || Math.hypot(x, z) > TOWER_FLOOR_RADIUS - 1) return null;
  const top = getGroundHeightAt(x, groundY + 1.15, z);
  if (top <= margin || Math.abs(top - groundY) > 1.9 || isArenaBarrierAt(x, top, z)) return null;
  // A blink can cross open void but cannot bypass a sealed gate or arena wall.
  const dx = x - enemy.x, dz = z - enemy.z;
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.52);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (isArenaBarrierAt(enemy.x + dx * t, groundY + (top - groundY) * t, enemy.z + dz * t)) return null;
  }
  return top;
}

function voidLeaperMaul(enemy) {
  const ux = Math.sin(enemy.facingYaw), uz = Math.cos(enemy.facingYaw);
  const x = enemy.x + ux * VOID_LEAPER_MAUL_FRONT, z = enemy.z + uz * VOID_LEAPER_MAUL_FRONT;
  for (const unit of getLivingPlayers()) {
    if (Math.abs(unit.y - enemy.y) > 1.45 || Math.hypot(unit.x - x, unit.z - z) > VOID_LEAPER_MAUL_RADIUS) continue;
    const dx = unit.x - enemy.x, dz = unit.z - enemy.z;
    if (dx * ux + dz * uz < 0 || isArenaBarrierAt(enemy.x + dx * 0.5, enemy.y, enemy.z + dz * 0.5)) continue;
    voidMobHit(enemy, unit, 11);
  }
  spawnSparkBurst(x, enemy.y + 0.34, z, 9, 'void');
}

const VOID_LEAPER = {
  hp: 25,
  speed: 5.4,
  radius: 0.67,

  init(enemy) {
    voidLeaperClear(enemy);
  },

  move(enemy, target, dt, motion) {
    if (enemy.jumpState !== 'idle' || (motion.distance < 1.15 && Math.abs(target.y - enemy.y) < 1.45)) {
      motion.navigate = false;
      motion.vx = motion.vz = 0;
    }
  },

  step(enemy, target, dt, groundY, dist) {
    const phase = enemy.jumpState;
    if (phase !== 'pounce') enemy.y += Math.max(-13 * dt, Math.min(10 * dt, groundY - enemy.y));
    const old = enemy.jumpTimer;
    if (phase !== 'idle') enemy.jumpTimer += dt;
    const time = enemy.jumpTimer;

    switch (phase) {
      case 'idle': {
        if (enemy.attackCooldown > 0 || groundY <= state.lavaY + 0.25) break;
        const yaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
        if (dist <= VOID_LEAPER_MAUL_FRONT + VOID_LEAPER_MAUL_RADIUS && Math.abs(target.y - enemy.y) <= 1.45) {
          enemy.facingYaw = yaw;
          enemy.jumpState = 'maul';
          enemy.attackPose = -0.05;
        } else if (dist >= 2.9 && dist <= 9 && Math.abs((target.lastGroundY ?? target.y) - groundY) <= 1.9) {
          const x = target.x, z = target.z;
          const landingGround = voidLeaperLandingGround(enemy, x, z, groundY);
          if (landingGround === null) break;
          enemy.facingYaw = yaw;
          enemy.jumpState = 'pounce';
          enemy.jumpPose = -0.05;
          enemy.leaperTakeoffY = groundY;
          enemy.leaperLandX = x;
          enemy.leaperLandY = landingGround;
          enemy.leaperLandZ = z;
          voidMobWarning(x, landingGround, z, VOID_LEAPER_POUNCE_RADIUS, VOID_LEAPER_IMPACT + 0.04);
        }
        break;
      }
      case 'maul': {
        if (time < VOID_LEAPER_MAUL_TELL) {
          enemy.attackPose = -time / VOID_LEAPER_MAUL_TELL;
          enemy.pulsePose = -enemy.attackPose * 0.52;
          break;
        }
        if (old < VOID_LEAPER_MAUL_TELL) {
          voidLeaperMaul(enemy);
          enemy.attackCooldown = 1.24;
        }
        enemy.attackPose = Math.max(0, 1 - (time - VOID_LEAPER_MAUL_TELL) / VOID_LEAPER_MAUL_RECOVERY);
        enemy.pulsePose = 0.76 * enemy.attackPose;
        if (enemy.attackPose === 0) voidLeaperClear(enemy);
        break;
      }
      case 'pounce': {
        if (time < VOID_LEAPER_COIL) {
          enemy.y = groundY;
          enemy.jumpPose = -time / VOID_LEAPER_COIL;
          enemy.pulsePose = -enemy.jumpPose * 0.72;
          break;
        }
        if (old < VOID_LEAPER_COIL) spawnSmokePuff(enemy.x, enemy.leaperTakeoffY, enemy.z, 7);
        if (time < VOID_LEAPER_BLINK) {
          const rise = (time - VOID_LEAPER_COIL) / (VOID_LEAPER_BLINK - VOID_LEAPER_COIL);
          enemy.y = enemy.leaperTakeoffY + 1.46 * Math.sin(rise * Math.PI / 2);
          enemy.jumpPose = 0.38 + 0.62 * rise;
          enemy.pulsePose = 0.8 + rise * 0.44;
          break;
        }
        if (old < VOID_LEAPER_BLINK) {
          const x = enemy.leaperLandX, z = enemy.leaperLandZ;
          const top = voidLeaperLandingGround(enemy, x, z, groundY);
          const fromX = enemy.x, fromY = enemy.y, fromZ = enemy.z;
          if (top === null || Math.abs(top - enemy.leaperLandY) > 0.075 || !tryVoidMobBlink(enemy, x, z, 0)) {
            enemy.jumpState = 'land';
            enemy.jumpTimer = 0;
            enemy.attackCooldown = 0.75;
            break;
          }
          spawnSparkBurst(fromX, fromY + 0.5, fromZ, 12, 'void');
          spawnSmokePuff(x, enemy.groundY + 1, z, 8);
        }
        // External pulls can move the leaper during the tell, but the blink commits its landing.
        enemy.x = enemy.leaperLandX;
        enemy.z = enemy.leaperLandZ;
        const fall = Math.min(1, (time - VOID_LEAPER_BLINK) / (VOID_LEAPER_IMPACT - VOID_LEAPER_BLINK));
        enemy.y = enemy.leaperLandY + 1.36 * (1 - fall * fall);
        enemy.jumpPose = 1 - 0.73 * fall;
        enemy.pulsePose = 1.18 - 0.52 * fall;
        if (fall === 1) {
          const floor = getGroundHeightAt(enemy.x, enemy.leaperLandY, enemy.z);
          enemy.y = enemy.groundY = floor;
          enemy.jumpState = 'land';
          enemy.jumpTimer = time - VOID_LEAPER_IMPACT;
          enemy.jumpPose = -0.91;
          enemy.pulsePose = 1.3;
          enemy.attackCooldown = 2.35;
          if (floor > state.lavaY + 0.25 && Math.abs(floor - enemy.leaperLandY) < 0.16 &&
              !isArenaBarrierAt(enemy.x, floor, enemy.z)) {
            voidMobPulse(enemy, enemy.x, floor, enemy.z, VOID_LEAPER_POUNCE_RADIUS, 14, VOID_LEAPER_LIFT);
            spawnVoidLandingRing(enemy.x, floor, enemy.z);
            spawnWaveRingEffect(enemy.x, floor, enemy.z, VOID_LEAPER_POUNCE_RADIUS, 0xbe73f4);
            spawnSparkBurst(enemy.x, floor + 0.12, enemy.z, 24, 'void');
          }
        }
        break;
      }
      case 'land': {
        const recover = Math.max(0, 1 - time / 0.46);
        enemy.jumpPose = -0.91 * recover;
        enemy.pulsePose = 1.3 * recover;
        if (!recover) voidLeaperClear(enemy);
        break;
      }
    }
  },

  die(enemy) {
    spawnSmokePuff(enemy.x, enemy.y + 0.25, enemy.z, 14);
    spawnSparkBurst(enemy.x, enemy.y + 0.52, enemy.z, 32, 'void');
    spawnWaveRingEffect(enemy.x, enemy.y + 0.28, enemy.z, 1.28, 0x8051a7);
  }
};
