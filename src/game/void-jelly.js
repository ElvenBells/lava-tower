const VOID_JELLY_BELL_Y = 2.23;
const VOID_JELLY_EYE_Z = 1.58;
const VOID_JELLY_HOVER = 0.24;
const VOID_JELLY_ATTACKS = {
  eye: { windup: 0.58, recovery: 0.43, cooldown: 2.05, range: 15 },
  gravity: { windup: 0.93, recovery: 0.62, cooldown: 4.5, range: 5.1 },
  sting: { windup: 0.47, recovery: 0.46, cooldown: 2.65, range: 1.95 }
};
const VOID_JELLY_GRAVITY = { pull: 6.8, vertical: 2.35 };
const VOID_JELLY_STING = { slow: 1.8, vertical: 1.25 };
const VOID_JELLY_COLLAPSE = { pull: 5.5, vertical: 2.1 };

function buildVoidJelly(art) {
  const ink = 0x170b31;
  const violet = 0x7340cb;
  const veil = 0x885df1;
  const lilac = 0xc184ff;
  const plasma = 0xf376fd;
  const white = 0xf4dcff;
  const tau = 2 * Math.PI;
  const sphere = new THREE.SphereGeometry(1, 14, 10);
  const mote = new THREE.IcosahedronGeometry(1, 0);
  const around = (angle, radius, y) => [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
  const orb = (node, color, at, scale, layer, rotation) => {
    art.part(node, sphere, color, at, rotation, scale, layer);
  };
  const lathe = (node, profile, color, layer) => {
    const points = profile.map(([r, y]) => new THREE.Vector2(r, y));
    art.part(node, new THREE.LatheGeometry(points, 32), color, undefined, undefined, undefined, layer);
  };
  const thread = (node, points, from, to, color, layer) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const segments = 9;
    const sides = 5;
    const geometry = new THREE.TubeGeometry(curve, segments, from, sides);
    const position = geometry.attributes.position;
    const normal = geometry.attributes.normal;
    // Taper each cross-section without breaking the curve into disconnected cones.
    for (let ring = 1; ring <= segments; ring++) {
      const taper = (to - from) * ring / segments;
      for (let side = 0; side <= sides; side++) {
        const i = ring * (sides + 1) + side;
        position.setXYZ(i, position.getX(i) + normal.getX(i) * taper,
          position.getY(i) + normal.getY(i) * taper, position.getZ(i) + normal.getZ(i) * taper);
      }
    }
    art.part(node, geometry, color, undefined, undefined, undefined, layer);
  };
  const torus = (node, radius, tube, y, color, layer) => {
    art.part(node, new THREE.TorusGeometry(radius, tube, 6, 48), color,
      [0, y, 0], [Math.PI / 2, 0, 0], undefined, layer);
  };

  art.joint('bell', 'body', [0, VOID_JELLY_BELL_Y, 0]);
  // Leave the underside open; the inner corona and drifting fog read through the skin.
  lathe('bell', [[1.23, -0.19], [1.39, -0.13], [1.48, 0.01], [1.45, 0.24],
    [1.31, 0.5], [1.09, 0.72], [0.79, 0.86], [0.42, 0.95], [0, 0.97]], veil, 'veil');
  lathe('bell', [[0.38, -0.28], [0.63, -0.25], [0.93, -0.21], [1.16, -0.16],
    [1.27, -0.05]], violet, 'veil');
  art.joint('jellyRim', 'bell');
  torus('jellyRim', 1.417, 0.042, -0.091, plasma, true);
  torus('jellyRim', 1.34, 0.021, -0.183, lilac, true);
  art.joint('jellyMist', 'bell', [0, 0.24, 0]);
  for (let i = 0; i < 6; i++) {
    const a = i * tau / 6;
    const points = Array.from({ length: 5 }, (_, j) =>
      around(a + j * 0.36, 0.86 - j * 0.15, -0.07 + Math.sin(j * 0.78 + i) * 0.15));
    thread('jellyMist', points, 0.11, 0.018, i % 2 ? lilac : veil, 'veil');
    orb('jellyMist', i % 2 ? 0x6965d5 : 0xa056f8, around(a + 0.25, 0.49, 0.03),
      [0.49, 0.085, 0.2], 'veil', [0.16, -a, 0.19]);
    art.part('jellyMist', mote, lilac, around(a - 0.3, 0.67, 0.25 * Math.sin(a * 2)),
      undefined, [0.024, 0.024, 0.024], true);
  }
  art.joint('jellyCore', 'jellyMist', [0, -0.27, 0]);
  orb('jellyCore', 0x6d32cc, [0, 0, 0], [0.36, 0.22, 0.36], 'veil');
  orb('jellyCore', plasma, [0, 0, 0], [0.21, 0.12, 0.21], true);
  orb('jellyCore', white, [0, -0.09, 0.02], [0.105, 0.066, 0.105], true);

  // The fixed eye hinge is also the projectile's muzzle reference.
  art.joint('jellyEye', 'body', [0, VOID_JELLY_BELL_Y, VOID_JELLY_EYE_Z - 0.18]);
  orb('jellyEye', ink, [0, 0, -0.01], [0.47, 0.33, 0.145]);
  art.panel('jellyEye', [[-0.42, 0.015], [-0.22, 0.20], [-0.02, 0.245], [0.23, 0.17],
    [0.43, 0.005], [0.22, -0.13], [0.015, -0.22], [-0.25, -0.14]], 0.25, lilac, true);
  orb('jellyEye', plasma, [0, 0.012, 0.125], [0.225, 0.15, 0.032], true);
  art.joint('jellyIris', 'jellyEye', [0, 0, 0.157]);
  art.panel('jellyIris', [[-0.071, 0.033], [0.013, 0.204], [0.089, 0.019],
    [0.017, -0.177], [-0.025, -0.068]], 0.023, ink);
  orb('jellyIris', white, [-0.028, 0.065, 0.018], [0.024, 0.086, 0.013], true, [0, 0, -0.22]);

  const skirts = [];
  for (let i = 0; i < 12; i++) {
    const a = i * tau / 12;
    const turn = i % 2 ? 1 : -1;
    thread('bell', [around(a + 0.18 * turn, 0.38, 0.947), around(a + 0.1 * turn, 0.76, 0.877),
      around(a - 0.042 * turn, 1.09, 0.738), around(a, 1.33, 0.503),
      around(a + 0.055 * turn, 1.475, 0.237), around(a, 1.49, 0.02)],
    0.015, 0.025, i % 3 === 0 ? lilac : violet, i % 3 === 0);
    art.part('jellyRim', mote, white, around(a, 1.415, -0.091), undefined, [0.036, 0.026, 0.036], true);
    if (i % 2 === 0) {
      const joint = 'jellySkirt' + i;
      art.joint(joint, 'bell', around(a, 1.32, -0.16));
      thread(joint, [[0, 0, 0], around(a, 0.15, -0.25), around(a - 0.42, 0.26, -0.50),
        around(a - 0.92, 0.19, -0.76), around(a - 1.2, 0.15, -0.94)], 0.076, 0.008, lilac, 'veil');
      skirts.push({ joint, a, x: -Math.sin(a), z: Math.cos(a) });
    }
  }

  const arms = [];
  for (let i = 0; i < 7; i++) {
    const a = i * tau / 7 + 0.22;
    const turn = i % 2 ? 1 : -1;
    const root = 'jellyArm' + i;
    const wrist = root + 'Wrist';
    const tip = root + 'Tip';
    const first = around(a + turn * 0.24, 0.23, -0.68);
    const second = around(a + turn * 0.96, 0.27, -0.56 - i % 3 * 0.045);
    const end = around(a + turn * 2.42, 0.19, -0.57 - i % 3 * 0.042);
    art.joint(root, 'bell', around(a, 0.75, -0.18));
    thread(root, [[0, 0, 0], around(a - turn * 0.18, 0.1, -0.27), first], 0.113, 0.070, violet);
    thread(root, [around(a, 0.085, -0.11), around(a - turn * 0.015, 0.196, -0.32),
      around(a + turn * 0.18, 0.295, -0.59)], 0.018, 0.014, lilac, true);
    art.joint(wrist, root, first);
    thread(wrist, [[0, 0, 0], around(a + turn * 0.60, 0.17, -0.29), second], 0.071, 0.038, veil);
    art.joint(tip, wrist, second);
    thread(tip, [[0, 0, 0], around(a + turn * 1.59, 0.15, -0.18),
      around(a + turn * 2.14, 0.21, -0.37), end], 0.045, 0.006, lilac, 'veil');
    thread(tip, [around(a + turn * 1.91, 0.164, -0.30), around(a + turn * 2.18, 0.214, -0.43), end],
      0.015, 0.003, white, true);
    arms.push({ root, wrist, tip, a, x: -Math.sin(a), z: Math.cos(a) });
  }

  return (joints, pose) => {
    const breath = Math.sin(pose.time * 3.2);
    const sting = Math.max(0, pose.jump);
    const coil = Math.max(0, -pose.jump);
    const pulse = pose.pulse;
    const squash = 0.055 * breath + 0.12 * coil + 0.13 * pulse - 0.12 * sting;
    joints.bell.scale.set(1 + squash * 0.65, 1 - squash, 1 + squash * 0.65);
    joints.jellyRim.scale.setScalar(1 + 0.022 * breath + 0.065 * pulse);
    joints.jellyMist.rotation.y = pose.time * 0.56;
    joints.jellyMist.position.y = 0.24 + Math.sin(pose.time * 2.2) * 0.055;
    joints.jellyCore.scale.setScalar(1 + 0.13 * breath + 0.52 * pulse);
    const eyeCharge = coil ? 0 : Math.max(0, -pose.attack);
    joints.jellyEye.scale.set(1 + 0.13 * eyeCharge, 1 + 0.18 * eyeCharge, 1);
    joints.jellyIris.scale.x = 1 + pulse * 0.32 - eyeCharge * 0.47;
    for (const skirt of skirts) {
      const wave = 0.21 * Math.sin(pose.time * 3.7 - skirt.a) + 0.43 * sting - 0.22 * coil;
      joints[skirt.joint].rotation.set(skirt.x * wave, 0, skirt.z * wave);
    }
    for (const arm of arms) {
      const phase = pose.time * 3.1 - arm.a;
      const sway = Math.sin(phase) * 0.20 + 1.06 * sting - 0.38 * coil;
      const curl = Math.sin(phase - 0.9) * 0.24 + 0.29 * coil - 0.23 * sting;
      const flick = Math.sin(phase - 1.8) * 0.38 + 0.53 * sting;
      joints[arm.root].rotation.set(arm.x * sway, 0, arm.z * sway);
      joints[arm.wrist].rotation.set(arm.x * curl, 0, arm.z * curl);
      joints[arm.tip].rotation.set(arm.x * flick, 0, arm.z * flick);
    }
  };
}

function voidJellyAim(ai, target) {
  ai.aimX = target.x;
  ai.aimY = target.y + 0.85;
  ai.aimZ = target.z;
}

function voidJellyTell(enemy, ai, target, attack) {
  ai.attack = attack;
  ai.recovering = false;
  ai.time = 0;
  if (attack === 'eye') {
    voidJellyAim(ai, target);
  } else {
    ai.markX = enemy.x;
    ai.markY = ai.floorY;
    ai.markZ = enemy.z;
    const { range, windup } = VOID_JELLY_ATTACKS[attack];
    voidMobWarning(ai.markX, ai.markY, ai.markZ, range, windup);
  }
}

function voidJellyStrike(enemy, ai) {
  if (ai.attack === 'eye') {
    const yaw = Math.atan2(ai.aimX - enemy.x, ai.aimZ - enemy.z);
    enemy.facingYaw = yaw;
    const baseScale = typeof getMobModelScale === 'function' ? getMobModelScale('void', 't') : MOB_MODEL_SCALE.t;
    const scale = baseScale * (enemy.eliteScale || 1);
    const pitch = enemy.pitch;
    const roll = enemy.roll;
    const localX = -VOID_JELLY_BELL_Y * Math.sin(roll);
    const localY = VOID_JELLY_BELL_Y * Math.cos(roll);
    const forward = localY * Math.sin(pitch) + VOID_JELLY_EYE_Z * Math.cos(pitch);
    const x = enemy.x + (localX * Math.cos(yaw) + forward * Math.sin(yaw)) * scale;
    const y = enemy.y + (localY * Math.cos(pitch) - VOID_JELLY_EYE_Z * Math.sin(pitch)) * scale;
    const z = enemy.z + (forward * Math.cos(yaw) - localX * Math.sin(yaw)) * scale;
    spawnVoidMobBolt(enemy, x, y, z, ai.aimX, ai.aimY, ai.aimZ, 11, 12);
    spawnSparkBurst(x, y, z, 5, 'void');
    return;
  }
  const gravity = ai.attack === 'gravity';
  const { markX: x, markY: y, markZ: z } = ai;
  const { range } = VOID_JELLY_ATTACKS[ai.attack];
  voidMobPulse(enemy, x, y, z, range, gravity ? 10 : 15, gravity ? VOID_JELLY_GRAVITY : VOID_JELLY_STING);
  spawnWaveRingEffect(x, y, z, range, gravity ? 0xa052ff : 0xec80ff);
  spawnSparkBurst(x, y + 0.21, z, gravity ? 16 : 12, 'void');
}

const VOID_JELLY = {
  hp: 82,
  speed: 2.55,
  radius: 0.96,
  flying: true,

  spawnOffsetY() {
    return VOID_JELLY_HOVER;
  },
  init(enemy) {
    enemy.voidJelly = {
      floorY: enemy.targetY, age: 0, vx: 0, vz: 0,
      orbit: Math.sin(enemy.x * 2.37 + enemy.z * 6.19) < 0 ? -1 : 1,
      turnTime: 0, attack: null, recovering: false, time: 0,
      cooldowns: { eye: 0.65, gravity: 1.3, sting: 0.35 }
    };
    enemy.targetY += VOID_JELLY_HOVER;
    enemy.pitch = 0;
    enemy.roll = 0;
  },

  move(enemy, target, dt, motion) {
    const ai = enemy.voidJelly;
    const { distance, speed, ux, uz } = motion;
    const braced = ai.attack && (!ai.recovering || ai.time < 0.16);
    if (braced) {
      // The two floor warnings keep their exact origin while the bell is braced.
      const coast = ai.attack === 'eye' ? Math.max(0, 1 - dt * 6) : 0;
      ai.vx *= coast;
      ai.vz *= coast;
      motion.navigate = false;
    } else {
      const dive = ai.cooldowns.sting <= 0.3 && distance < 4.1 && Math.abs(target.y - ai.floorY) < 1.6;
      const skirting = ai.turnTime > 0;
      const drive = Math.max(-0.72, Math.min(skirting ? 0.24 : 1, (distance - (dive ? 1.32 : 3.8)) * 0.65));
      const orbit = ai.orbit * (skirting ? 0.88 : dive ? 0.18 : distance > 6 ? 0.12 : 0.55);
      const thrust = speed * (0.91 + 0.14 * Math.sin(ai.age * 3.2));
      const turn = Math.min(1, dt * 2.9);
      ai.vx += ((ux * drive - uz * orbit) * thrust - ai.vx) * turn;
      ai.vz += ((uz * drive + ux * orbit) * thrust - ai.vz) * turn;
      motion.navigate = distance > 5.5 && !skirting;
    }
    motion.vx = ai.vx;
    motion.vz = ai.vz;
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const ai = enemy.voidJelly;
    const cooldowns = ai.cooldowns;
    ai.age += dt;
    ai.turnTime -= dt;
    if (blocked) {
      ai.vx *= 0.48;
      ai.vz *= 0.48;
      if (ai.turnTime <= 0) {
        ai.orbit = -ai.orbit;
        ai.turnTime = 0.62;
      }
    }
    // A lower slab visible through a gap is not the jelly's current floor.
    if (groundY > state.lavaY + 0.04 && groundY >= ai.floorY - 2.4) ai.floorY = groundY;
    else ai.floorY = target.lastGroundY ?? ai.floorY;
    const hover = ai.attack === 'sting' ? 0.07 : VOID_JELLY_HOVER + 0.08 * Math.sin(ai.age * 3.2);
    const lift = ai.floorY + hover - enemy.y;
    enemy.y += Math.max(-2.8 * dt, Math.min(3.5 * dt, lift * Math.min(1, dt * 4.4)));

    cooldowns.eye -= dt;
    cooldowns.gravity -= dt;
    cooldowns.sting -= dt;
    enemy.attackPose = 0;
    enemy.jumpPose = 0;
    enemy.pulsePose = 0;
    if (!ai.attack) {
      const dy = Math.abs(target.y - ai.floorY);
      if (cooldowns.sting <= 0 && dist <= VOID_JELLY_ATTACKS.sting.range - 0.22 && dy < 1.2) {
        voidJellyTell(enemy, ai, target, 'sting');
      } else if (cooldowns.gravity <= 0 && dist <= VOID_JELLY_ATTACKS.gravity.range - 0.48 && dy < 2.35) {
        voidJellyTell(enemy, ai, target, 'gravity');
      } else if (cooldowns.eye <= 0 && dist < VOID_JELLY_ATTACKS.eye.range && dist > 1.7 && dy < 3.4) {
        voidJellyTell(enemy, ai, target, 'eye');
      }
    }
    const attack = ai.attack;
    if (attack === 'eye' && !ai.recovering && ai.time < VOID_JELLY_ATTACKS.eye.windup * 0.63) {
      voidJellyAim(ai, target);
    }
    const aimX = attack === 'eye' ? ai.aimX : target.x;
    const aimZ = attack === 'eye' ? ai.aimZ : target.z;
    const desiredYaw = Math.atan2(aimX - enemy.x, aimZ - enemy.z);
    const oldYaw = enemy.facingYaw ?? desiredYaw;
    const yawDelta = Math.atan2(Math.sin(desiredYaw - oldYaw), Math.cos(desiredYaw - oldYaw));
    const yaw = enemy.facingYaw = oldYaw + yawDelta * Math.min(1, dt * (attack === 'eye' ? 11 : 5));
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const bank = attack ? 0 : (ai.vx * cos - ai.vz * sin) * -0.09;
    const tilt = attack ? 0 : (ai.vx * sin + ai.vz * cos) * 0.048;
    enemy.roll += (bank - enemy.roll) * Math.min(1, dt * 5);
    enemy.pitch += (tilt - enemy.pitch) * Math.min(1, dt * 5);
    if (!attack) return;

    const config = VOID_JELLY_ATTACKS[attack];
    ai.time += dt;
    if (!ai.recovering && ai.time >= config.windup) {
      voidJellyStrike(enemy, ai);
      cooldowns[attack] = config.cooldown;
      ai.recovering = true;
      ai.time = 0;
    }
    if (ai.recovering && ai.time >= config.recovery) {
      ai.attack = null;
      return;
    }
    const amount = ai.recovering ? 1 - ai.time / config.recovery : ai.time / config.windup;
    if (attack === 'gravity') {
      enemy.pulsePose = ai.recovering ? amount : 0.12 + 0.57 * amount;
    } else {
      enemy.attackPose = ai.recovering ? amount : -amount;
      if (attack === 'sting') enemy.jumpPose = enemy.attackPose;
      enemy.pulsePose = amount * (attack === 'eye' ? 0.48 : 0.24);
    }
  },

  die(enemy) {
    const { x, y, z } = enemy;
    const floor = enemy.voidJelly.floorY;
    const baseScale = typeof getMobModelScale === 'function' ? getMobModelScale('void', 't') : MOB_MODEL_SCALE.t;
    const coreY = y + VOID_JELLY_BELL_Y * baseScale * (enemy.eliteScale || 1);
    for (let i = 0; i < 7; i++) {
      const a = i * (2 * Math.PI / 7);
      spawnGlobalBolt(x + Math.cos(a) * 1.55, coreY + Math.sin(a * 3) * 0.57,
        z + Math.sin(a) * 1.55, x, coreY, z, 0.10, 7, i % 2 ? 0xb76bff : 0xf5bbff);
    }
    spawnWaveRingEffect(x, coreY, z, 0.8, 0xf1bdff);
    spawnVoidLandingRing(x, floor, z);
    voidMobPulse(enemy, x, floor, z, 2.55, 7, VOID_JELLY_COLLAPSE);
  }
};
