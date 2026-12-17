function buildAshBrazier(art) {
  const rock = new THREE.IcosahedronGeometry(1, 0);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const band = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
  const bowl = new THREE.LatheGeometry([
    [0.39, -0.68], [0.59, -0.55], [0.72, -0.23], [0.79, 0.21], [0.94, 0.49],
    [0.94, 0.61], [0.79, 0.61], [0.66, 0.29], [0.47, 0.02]
  ].map(([r, y]) => new THREE.Vector2(r, y)), 8);
  art.joint('cauldron', 'body', [0, -0.12, 0]);
  art.part('cauldron', bowl, 0x393132);
  art.part('cauldron', band, 0x806b62, [0, 0.54, 0], [0, 0, 0], [0.956, 0.15, 0.956]);
  art.part('cauldron', band, 0x92664f, [0, 0.41, 0], [0, 0, 0], [0.898, 0.058, 0.898]);
  art.part('cauldron', band, 0x725449, [0, -0.38, 0], [0, 0, 0], [0.681, 0.09, 0.681]);
  art.part('cauldron', new THREE.CylinderGeometry(0.55, 0.35, 0.23, 8), 0x3c3232, [0, -0.66, 0]);
  art.part('cauldron', new THREE.CylinderGeometry(0.768, 0.55, 0.16, 8), 0xff5615, [0, 0.424, 0], undefined, undefined, true);

  art.joint('fire', 'cauldron', [0, 0.51, 0]);
  const flames = [
    [-0.23, 0.21, -0.12, 0.82, 0.32, 0.26], [0.34, 0.03, 0.48, 0.68, 0.26, 0.26],
    [0.08, -0.31, -0.02, 0.72, -0.49, 0.25], [-0.38, -0.16, -0.48, 0.52, -0.29, 0.22]
  ];
  for (const [x, z, tx, ty, tz, radius] of flames) {
    addAshFlame(art, 'fire', [x, -0.08, z], [(2 * x + tx) / 3, ty * 0.37, (2 * z + tz) / 3], [tx, ty, tz], radius);
  }
  art.part('fire', rock, 0xffc35d, [0.09, 0.1, 0.12], [0.1, 0, 0.3], [0.38, 0.25, 0.34], true);
  art.part('fire', rock, 0xff9532, [-0.33, 0.88, -0.08], [0.1, 0, 0.5], [0.06, 0.12, 0.06], true);
  art.part('fire', rock, 0xff6820, [0.38, 1.03, 0.08], [0.35, 0, 0.1], [0.042, 0.075, 0.045], true);

  const shutters = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i + 0.5) * Math.PI / 4;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const shutter = `shutter${i}`;
    shutters.push(shutter);
    art.part('cauldron', box, i % 2 ? 0x66534b : 0x594b46, [0.7 * sin, 0.01, 0.7 * cos], [0.22, angle, 0], [0.33, 0.64, 0.17]);
    art.part('cauldron', box, 0x271c1b, [0.798 * sin, 0.08, 0.798 * cos], [0, angle, 0], [0.21, 0.25, 0.046]);
    art.part('cauldron', box, 0xef480d, [0.824 * sin, 0.08, 0.824 * cos], [0, angle, 0], [0.155, 0.19, 0.018], true);
    art.part('cauldron', box, 0xffa632, [0.838 * sin, 0.058, 0.838 * cos], [0, angle, 0], [0.11, 0.055, 0.016], true);
    for (const x of [-0.124, 0.124]) {
      art.part('cauldron', rock, 0x9c7c67, [0.804 * sin + x * cos, -0.17, 0.804 * cos - x * sin], [0, angle, 0], [0.045, 0.045, 0.037]);
    }
    art.part('cauldron', rock, 0xac8b70, [0.869 * sin, 0.54, 0.869 * cos], [0, angle, 0], [0.079, 0.071, 0.051]);
    art.joint(shutter, 'cauldron', [0.854 * sin, 0.207, 0.854 * cos]);
    art.part(shutter, box, 0x443635, [0, -0.105, 0], [0, 0, 0], [0.227, 0.209, 0.045]);
    art.part(shutter, box, 0x746058, [0, -0.154, 0.028], [0, 0, 0], [0.221, 0.035, 0.041]);
    art.part(shutter, box, 0x998171, [0, 0, 0.014], [0, 0, 0], [0.29, 0.051, 0.076]);
  }

  const legs = [];
  const pin = new THREE.CylinderGeometry(1, 1, 1, 8);
  for (let i = 0; i < 4; i++) {
    const angle = (i + 0.5) * Math.PI / 2;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const mount = `mount${i}`;
    const hip = `hip${i}`;
    const knee = `knee${i}`;
    const hook = `hook${i}`;
    legs.push({ mount, hip, knee, hook, angle });
    art.joint(mount, 'body', [0.49 * sin, -0.27, 0.49 * cos]);
    art.joint(hip, mount);
    art.joint(knee, hip, [0, -0.19, 0.47]);
    art.joint(hook, knee, [0, -0.54, 0.19]);
    art.part(hip, pin, 0x817063, [0, -0.04, 0.03], [0, 0, Math.PI / 2], [0.19, 0.4, 0.19]);
    art.spike(hip, [0, -0.04, 0.05], [0, -0.19, 0.47], 0.19, 0.17, 0x574943, false, 4);
    art.spike(hip, [0.108, -0.005, 0.07], [0.121, -0.125, 0.44], 0.026, 0.033, 0x9b7964, false, 4);
    art.part(knee, pin, 0x625550, [0, 0, 0], [0, 0, Math.PI / 2], [0.18, 0.38, 0.18]);
    for (const side of [-1, 1]) {
      art.part(knee, pin, 0xa0846b, [side * 0.202, 0, 0], [0, 0, Math.PI / 2], [0.077, 0.053, 0.077]);
    }
    art.spike(knee, [0, -0.024, 0], [0, -0.54, 0.19], 0.154, 0.102, 0x534341, false, 4);
    art.spike(knee, [0, -0.11, 0.125], [0, -0.47, 0.262], 0.024, 0.019, 0xb23616, true, 4);
    art.part(hook, box, 0x3e3030, [0, -0.005, 0], [0.18, 0, 0], [0.27, 0.17, 0.24]);
    for (const side of [-1, 1]) {
      const x = 0.083 * side;
      art.spike(hook, [x, 0.012, -0.045], [x, -0.082, 0.147], 0.075, 0.067, 0x8e2e1e, false, 5);
      art.spike(hook, [x, -0.08, 0.142], [x, -0.167, 0.188], 0.063, 0.042, 0xe04214, true, 5);
      art.spike(hook, [x, -0.166, 0.184], [x, -0.204, 0.09], 0.04, 0.008, 0xff7b28, true, 5);
    }
  }

  const shutterAngles = shutters.map((_, i) => (i + 0.5) * Math.PI / 4);
  return (joints, pose) => {
    const brace = Math.min(1, Math.abs(pose.attack) * 3);
    const burn = Math.max(0, pose.pulse);
    const gait = pose.gait ?? pose.time * 8;
    const stride = Math.abs(pose.stride) * (1 - brace);
    joints.cauldron.rotation.x = 0.58 * Math.max(0, -pose.attack) + 0.15 * brace - 0.3 * burn;
    joints.cauldron.rotation.z = Math.cos(gait) * stride * 0.055;
    joints.cauldron.position.y = -0.12 - 0.09 * brace + 0.035 * stride * Math.abs(Math.sin(gait));
    joints.fire.scale.y = 0.85 + 0.13 * Math.sin(pose.time * 13) + 0.3 * brace + 0.48 * burn;
    joints.fire.rotation.y = Math.sin(pose.time * 3.5) * 0.12;
    for (let i = 0; i < shutters.length; i++) {
      joints[shutters[i]].rotation.set(0, shutterAngles[i], 0, 'YXZ');
      joints[shutters[i]].rotation.x = -(0.1 + 0.08 * Math.sin(pose.time * 7 + i) + brace * 0.82 + burn * 0.54);
    }
    for (let i = 0; i < legs.length; i++) {
      const { mount, hip, knee, hook, angle } = legs[i];
      const swing = (i % 2 ? -1 : 1) * Math.sin(gait);
      const lift = Math.max(0, (i % 2 ? -1 : 1) * Math.cos(gait)) * stride;
      joints[mount].rotation.y = angle + swing * Math.sin(angle) * stride * 0.14;
      joints[mount].position.y = -0.27 - 0.1 * brace;
      joints[hip].rotation.x = -brace * 0.26 + swing * Math.cos(angle) * stride * 0.17;
      joints[knee].rotation.x = brace * 0.41 - lift * 0.53;
      joints[hook].rotation.x = -brace * 0.15 + lift * 0.36;
    }
  };
}

const ASH_BRAZIER = {
  hp: 24,
  speed: 2.65,
  radius: 0.68,

  init(enemy) {
    enemy.targetY = enemy.anchorY + 0.65;
    enemy.gaitPhase = 0;
    enemy.brazierX = enemy.x;
    enemy.brazierZ = enemy.z;
    enemy.brazierPhase = 'stalk';
    enemy.brazierTimer = 0.9 + Math.random() * 0.65;
    enemy.attackPose = 0;
    enemy.pulsePose = 0;
  },

  move(enemy, target, dt, motion) {
    const sameLevel = Math.abs(target.y - enemy.y) < 2.6;
    if (enemy.brazierPhase !== 'stalk' || (sameLevel && motion.distance <= 5.8)) {
      motion.vx = motion.vz = 0;
      motion.navigate = false;
    }
  },

  step(enemy, target, dt, groundY, dist) {
    ashMobGround(enemy, groundY + 0.65, dt);
    enemy.pulsePose = Math.max(0, enemy.pulsePose - 5 * dt);
    enemy.brazierTimer -= dt;

    if (enemy.brazierPhase === 'stalk') {
      const dx = enemy.x - enemy.brazierX;
      const dz = enemy.z - enemy.brazierZ;
      const moved = Math.hypot(dx, dz);
      const before = Math.floor(enemy.gaitPhase / Math.PI + 0.5) % 2;
      enemy.gaitPhase = (enemy.gaitPhase + moved * 3.35) % (2 * Math.PI);
      const after = Math.floor(enemy.gaitPhase / Math.PI + 0.5) % 2;
      if (before !== after && dist < 26) {
        const yaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
        const angle = yaw + Math.PI * (after ? 0.25 : 0.75);
        const fx = Math.sin(angle) * 0.68;
        const fz = Math.cos(angle) * 0.68;
        spawnWaveRingEffect(enemy.x + fx, groundY, enemy.z + fz, 0.24, 0xff5b21);
        spawnWaveRingEffect(enemy.x - fx, groundY, enemy.z - fz, 0.24, 0xff5b21);
      }
      if (enemy.brazierTimer <= 0 && dist < 10.5 && Math.abs(target.y - enemy.y) < 2.6) {
        enemy.brazierPhase = 'brace';
        enemy.brazierTimer = 0.88;
        enemy.brazierShot = 0;
        enemy.attackPose = -0.08;
        enemy.brazierAimX = target.x;
        enemy.brazierAimY = target.y;
        enemy.brazierAimZ = target.z;
        enemy.facingYaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
        spawnWaveRingEffect(enemy.x, groundY, enemy.z, 1.13, 0xdc4c22);
        spawnSmokePuff(enemy.x, enemy.y + 0.35, enemy.z, 5);
      }
    } else if (enemy.brazierPhase === 'brace') {
      enemy.attackPose = -Math.min(1, 1.08 - enemy.brazierTimer / 0.88);
      if (enemy.brazierTimer <= 0) {
        enemy.brazierPhase = 'volley';
      }
    }

    if (enemy.brazierPhase === 'volley' && enemy.brazierTimer <= 0) {
      const shot = enemy.brazierShot++;
      const lateral = shot === 0 ? 0 : shot === 1 ? -1.35 : 1.35;
      const sin = Math.sin(enemy.facingYaw);
      const cos = Math.cos(enemy.facingYaw);
      const tx = enemy.brazierAimX + lateral * cos;
      const tz = enemy.brazierAimZ - lateral * sin;
      spawnAshMortar(enemy, enemy.x + sin * 0.24, enemy.y + 0.4, enemy.z + cos * 0.24,
        tx, enemy.brazierAimY, tz, 9, 1.42, 0.92 + shot * 0.05);
      spawnSparkBurst(enemy.x + sin * 0.24, enemy.y + 0.4, enemy.z + cos * 0.24, 7, 'fire');
      enemy.attackPose = -0.72;
      enemy.pulsePose = 1;
      enemy.brazierTimer = shot === 2 ? 0.56 : 0.23;
      if (shot === 2) enemy.brazierPhase = 'recover';
    }

    if (enemy.brazierPhase === 'recover') {
      enemy.attackPose = -0.72 * Math.max(0, enemy.brazierTimer / 0.56);
      if (enemy.brazierTimer <= 0) {
        enemy.brazierPhase = 'stalk';
        enemy.brazierTimer = 2.9 + Math.random() * 0.5;
        enemy.facingYaw = undefined;
      }
    }
    enemy.brazierX = enemy.x;
    enemy.brazierZ = enemy.z;
  },

  die(enemy) {
    const target = enemy.targetPlayer || state.player;
    const yaw = enemy.facingYaw ?? Math.atan2(target.x - enemy.x, target.z - enemy.z);
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    const y = getGroundHeightAt(enemy.x, enemy.y, enemy.z);
    enemy.facingYaw = yaw;
    enemy.deathPose = 1.05;
    spawnAshSlagPool(enemy.x, y, enemy.z, 1.55, 6.0, 5);
    for (let i = 1; i <= 2; i++) {
      const x = enemy.x + sin * i * 1.18;
      const z = enemy.z + cos * i * 1.18;
      const ground = getGroundHeightAt(x, enemy.y, z);
      if (Math.abs(ground - y) > 0.8) break;
      spawnAshSlagPool(x, ground, z, 1.4 - i * 0.15, 6.0 - i * 0.65, 5);
      spawnSparkBurst(x, ground + 0.1, z, 10, 'fire');
    }
    spawnWaveRingEffect(enemy.x, y, enemy.z, 1.38, 0xff5b19);
    spawnSmokePuff(enemy.x + sin * 0.55, y + 0.25, enemy.z + cos * 0.55, 9);
  }
};
