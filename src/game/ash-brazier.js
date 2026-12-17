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

  // Кипящие пузыри лавы в чаше (вздуваются при наведении и мортирном залпе)
  const bubbles = [];
  const bubbleGeo = new THREE.SphereGeometry(1, 8, 6);
  const bubblePos = [[-0.28, 0.02, 0.18], [0.24, 0.04, 0.22], [0.04, 0.02, -0.22]];
  for (let i = 0; i < bubblePos.length; i++) {
    const bName = `lavaBubble${i}`;
    art.joint(bName, 'fire', bubblePos[i]);
    art.part(bName, bubbleGeo, i === 1 ? 0xffdf78 : 0xff7e1e, [0, 0, 0], undefined, [0.18, 0.16, 0.18], true);
    bubbles.push({ name: bName, phase: i * 2.1 });
  }

  // Поток выливающейся лавы из переднего края котла (виден в фазе «Излияние лавы»)
  art.joint('lavaStream', 'cauldron', [0, 0.44, 0.84]);
  art.spike('lavaStream', [0, 0.04, -0.06], [0, -0.45, 0.62], 0.34, 0.24, 0xff6b16, true, 6);
  art.spike('lavaStream', [0, -0.45, 0.62], [0, -1.35, 1.05], 0.24, 0.38, 0xff9d2e, true, 6);
  art.spike('lavaStream', [0, 0.02, 0.0], [0, -1.25, 0.96], 0.18, 0.22, 0xffe484, true, 5);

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
    legs.push({ mount, hip, knee, hook, angle, isFront: cos > 0 });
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
    const t = pose.time;
    const aimTilt = Math.max(0, -pose.attack);      // Наведение и присед перед мортирным залпом
    const recoil = Math.max(0, pose.attack);        // Отдача после выстрела
    const clamp = Math.max(0, -(pose.jump || 0));   // Фиксация и защемление упоров в пол
    const pour = Math.max(0, pose.jump || 0);       // Излияние лавы (~45–55° наклон котла вперёд)
    const anchored = Math.min(1, clamp + aimTilt * 0.9 + pour);
    const burn = Math.max(0, pose.pulse);
    const gait = pose.gait ?? t * 7.2;
    const stride = Math.abs(pose.stride) * (1 - anchored);
    const idleHum = (1 - Math.min(1, stride + anchored)) * Math.sin(t * 2.4) * 0.032;

    const heavyBob = Math.pow(Math.abs(Math.sin(gait)), 1.6) * 0.065 * stride;
    joints.cauldron.rotation.x =
      -0.34 * aimTilt + 0.24 * recoil + 0.86 * pour + 0.05 * Math.sin(gait * 2) * stride;
    joints.cauldron.rotation.z =
      Math.cos(gait) * stride * 0.095 + Math.sin(t * 28) * 0.028 * (aimTilt + pour);
    joints.cauldron.position.y =
      -0.12 - 0.22 * clamp - 0.14 * recoil - 0.1 * pour + heavyBob + idleHum;
    joints.cauldron.position.z = 0.24 * pour - 0.08 * aimTilt;

    joints.fire.scale.set(
      1 + 0.14 * burn + 0.18 * pour,
      0.85 + 0.15 * Math.sin(t * 13) + 0.45 * aimTilt + 0.58 * burn + 0.30 * pour,
      1 + 0.14 * burn + 0.26 * pour
    );
    joints.fire.rotation.y = Math.sin(t * 3.5) * 0.14;
    for (const { name, phase } of bubbles) {
      const boil = Math.max(0, Math.sin(t * (5.5 + aimTilt * 8 + burn * 6) + phase));
      const sc = 0.45 + boil * (0.65 + aimTilt * 0.95 + burn * 0.85);
      joints[name].scale.setScalar(sc);
      joints[name].position.y = 0.04 + boil * (0.14 + aimTilt * 0.34 + burn * 0.24);
    }

    joints.lavaStream.visible = pour > 0.22;
    if (joints.lavaStream.visible) {
      const flow = Math.min(1, (pour - 0.22) / 0.45);
      joints.lavaStream.scale.set(
        0.65 + flow * 0.48 + Math.sin(t * 24) * 0.09,
        flow * (0.98 + Math.sin(t * 19) * 0.12),
        0.72 + flow * 0.42
      );
      joints.lavaStream.rotation.x = -0.35 * pour;
    }

    for (let i = 0; i < shutters.length; i++) {
      joints[shutters[i]].rotation.set(0, shutterAngles[i], 0, 'YXZ');
      joints[shutters[i]].rotation.x =
        -(0.1 + 0.09 * Math.sin(t * 6.5 + i) + anchored * 0.82 + burn * 0.62);
    }

    for (let i = 0; i < legs.length; i++) {
      const { mount, hip, knee, hook, angle, isFront } = legs[i];
      const phaseSign = i % 2 ? -1 : 1;
      const swing = phaseSign * Math.sin(gait);
      const lift = Math.pow(Math.max(0, phaseSign * Math.cos(gait)), 1.35) * stride;
      const pourLift = pour * (isFront ? -0.36 : 0.52);

      joints[mount].rotation.y = angle + swing * Math.sin(angle) * stride * 0.16;
      joints[mount].position.y = -0.27 - 0.15 * clamp - 0.08 * recoil + (isFront ? -0.15 : 0.14) * pour;
      joints[hip].rotation.x = -clamp * 0.36 - recoil * 0.22 + pourLift + swing * Math.cos(angle) * stride * 0.22;
      joints[knee].rotation.x = clamp * 0.56 + recoil * 0.28 - pourLift * 0.88 - lift * 0.68;
      joints[hook].rotation.x = -clamp * 0.22 + lift * 0.46 - (isFront ? 0.30 : -0.20) * pour;
    }
  };
}

const ASH_BRAZIER = {
  hp: 24,
  speed: 2.65,
  radius: 0.68,

  spawnOffsetY(enemy) {
    const scale = (typeof getMobModelScale === 'function' ? getMobModelScale('ash', 'r') : 0.87) * (enemy?.eliteScale || 1);
    return 1.21 * scale;
  },
  init(enemy) {
    enemy.targetY = enemy.anchorY + this.spawnOffsetY(enemy);
    enemy.gaitPhase = 0;
    enemy.brazierX = enemy.x;
    enemy.brazierZ = enemy.z;
    enemy.brazierPhase = 'stalk';
    enemy.brazierTimer = 0.85 + Math.random() * 0.55;
    enemy.brazierPrevHp = enemy.hp;
    enemy.brazierPourTick = 0;
    enemy.brazierTiltSign = 1;
    enemy.attackPose = 0;
    enemy.jumpPose = 0;
    enemy.pulsePose = 0;
    enemy.pourPoolDone = 0;
    enemy.roll = 0;
  },

  move(enemy, target, dt, motion) {
    const sameLevel = Math.abs(target.y - enemy.y) < 2.6;
    if (enemy.brazierPhase !== 'stalk' || (sameLevel && motion.distance <= 5.4)) {
      motion.vx = motion.vz = 0;
      motion.navigate = false;
    }
  },

  step(enemy, target, dt, groundY, dist) {
    ashMobGround(enemy, groundY + this.spawnOffsetY(enemy), dt);
    const hpDrop = (enemy.brazierPrevHp ?? enemy.hp) - enemy.hp;
    enemy.brazierPrevHp = enemy.hp;
    enemy.pulsePose = Math.max(0, enemy.pulsePose - 3.8 * dt);
    enemy.brazierTimer -= dt;
    enemy.roll *= Math.max(0, 1 - dt * 6);

    // Попадание тяжёлым ударом по опорам при наведении / восстановлении вызывает перекос и срыв наведения (~0.75 с)
    const heavyThreshold = enemy.brazierPhase === 'brace' ? enemy.maxHp * 0.24 : enemy.maxHp * 0.16;
    if (hpDrop >= heavyThreshold && (enemy.brazierPhase === 'brace' || enemy.brazierPhase === 'pour-windup')) {
      enemy.brazierPhase = 'stagger';
      enemy.brazierTimer = 0.72;
      enemy.brazierTiltSign = Math.random() < 0.5 ? -1 : 1;
      spawnSparkBurst(enemy.x, enemy.y + 0.25, enemy.z, 12, 'fire');
      spawnAshSlagPool(enemy.x, groundY, enemy.z, 1.15, 2.5, 4 * (enemy.damageMultiplier || 1));
    }

    if (enemy.brazierPhase === 'stagger') {
      const k = Math.max(0, enemy.brazierTimer / 0.72);
      enemy.roll = enemy.brazierTiltSign * 0.34 * Math.sin(k * Math.PI);
      enemy.attackPose *= 0.85;
      enemy.jumpPose *= 0.85;
      if (enemy.brazierTimer <= 0) {
        enemy.brazierPhase = 'stalk';
        enemy.brazierTimer = 1.2;
        enemy.roll = 0;
      }
      enemy.brazierX = enemy.x;
      enemy.brazierZ = enemy.z;
      return;
    }

    if (enemy.brazierPhase === 'stalk') {
      enemy.attackPose *= Math.max(0, 1 - dt * 8);
      enemy.jumpPose *= Math.max(0, 1 - dt * 8);
      const dx = enemy.x - enemy.brazierX;
      const dz = enemy.z - enemy.brazierZ;
      const moved = Math.hypot(dx, dz);
      const before = Math.floor(enemy.gaitPhase / Math.PI + 0.5) % 2;
      enemy.gaitPhase = (enemy.gaitPhase + moved * 3.1) % (2 * Math.PI);
      const after = Math.floor(enemy.gaitPhase / Math.PI + 0.5) % 2;
      if (before !== after && dist < 26) {
        const yaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
        const angle = yaw + Math.PI * (after ? 0.25 : 0.75);
        const fx = Math.sin(angle) * 0.72;
        const fz = Math.cos(angle) * 0.72;
        spawnWaveRingEffect(enemy.x + fx, groundY, enemy.z + fz, 0.28, 0xff5b21);
        spawnWaveRingEffect(enemy.x - fx, groundY, enemy.z - fz, 0.28, 0xff5b21);
        spawnSparkBurst(enemy.x + fx, groundY + 0.08, enemy.z + fz, 3, 'fire');
        // Раскалённый след когтей на полу (~2.4 с)
        spawnAshSlagPool(enemy.x + fx, groundY, enemy.z + fz, 0.26, 2.4, 0);
        if (dist < 6.5) triggerScreenShake(0.05);
      }
      if (enemy.brazierTimer <= 0 && dist < 14 && Math.abs(target.y - enemy.y) < 3.0) {
        enemy.facingYaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
        enemy.brazierAimX = target.x;
        enemy.brazierAimY = target.y;
        enemy.brazierAimZ = target.z;
        // Ближняя дистанция (1.5–4.5 м): Излияние лавы; средняя/дальняя (4.5–14 м): Фиксация -> Мортирный залп
        if (dist <= 4.5) {
          enemy.brazierPhase = 'pour-windup';
          enemy.brazierTimer = 0.58;
          enemy.pourPoolDone = 0;
          enemy.brazierPourTick = 0;
          spawnSmokePuff(enemy.x, enemy.y + 0.45, enemy.z, 6);
        } else {
          enemy.brazierPhase = 'brace';
          enemy.brazierTimer = 0.85;
          enemy.brazierShot = 0;
          enemy.jumpPose = -0.25;
          spawnWaveRingEffect(enemy.x, groundY, enemy.z, 1.25, 0xdc4c22);
          spawnSparkBurst(enemy.x, groundY + 0.1, enemy.z, 10, 'land');
          spawnSmokePuff(enemy.x, enemy.y + 0.35, enemy.z, 6);
        }
      }
    } else if (enemy.brazierPhase === 'brace') {
      // Фиксация упоров + плавное наведение ствола-котла на цель
      const prog = 1 - Math.max(0, enemy.brazierTimer) / 0.85;
      if (prog < 0.65) {
        enemy.facingYaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
        enemy.brazierAimX = target.x;
        enemy.brazierAimY = target.y;
        enemy.brazierAimZ = target.z;
      }
      enemy.jumpPose = -Math.min(1, prog * 2.2);
      enemy.attackPose = -Math.max(0, (prog - 0.30) / 0.70);
      enemy.pulsePose = Math.max(enemy.pulsePose, 0.55 * prog);
      if (enemy.brazierTimer <= 0) {
        enemy.brazierPhase = 'volley';
      }
    } else if (enemy.brazierPhase === 'pour-windup') {
      const prog = 1 - Math.max(0, enemy.brazierTimer) / 0.58;
      if (prog < 0.45) enemy.facingYaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);
      enemy.jumpPose = 0.35 * prog;
      enemy.pulsePose = 0.65 * prog;
      if (enemy.brazierTimer <= 0) {
        enemy.brazierPhase = 'pour';
        enemy.brazierTimer = 1.05;
      }
    } else if (enemy.brazierPhase === 'pour') {
      // Поворот заблокирован во время излияния лавы — можно обойти с фланга!
      const prog = 1 - Math.max(0, enemy.brazierTimer) / 1.05;
      enemy.jumpPose = 0.35 + 0.65 * Math.sin(Math.min(1, prog * 1.15) * Math.PI * 0.5);
      enemy.pulsePose = 0.95;
      const sin = Math.sin(enemy.facingYaw);
      const cos = Math.cos(enemy.facingYaw);
      const px = enemy.x + sin * 1.95;
      const pz = enemy.z + cos * 1.95;
      if (Math.random() < 0.6) {
        spawnSparkBurst(px, groundY + 0.14, pz, 4, 'fire');
      }
      // Периодический конусный урон потоком лавы перед собой (1.2–4.0 м)
      enemy.brazierPourTick -= dt;
      if (enemy.brazierPourTick <= 0) {
        enemy.brazierPourTick = 0.24;
        for (const unit of getLivingPlayers()) {
          const udx = unit.x - enemy.x;
          const udz = unit.z - enemy.z;
          const ud = Math.hypot(udx, udz);
          if (ud >= 0.8 && ud <= 4.1 && Math.abs(unit.y - groundY) < 1.35 && (udx * sin + udz * cos) / ud >= 0.72) {
            ashMobHit(enemy, unit, 5);
          }
        }
      }
      if (enemy.pourPoolDone === 0 && prog >= 0.22) {
        enemy.pourPoolDone = 1;
        const poolY = getGroundHeightAt(px, enemy.y, pz);
        spawnAshSlagPool(px, poolY, pz, 1.55, 5.2, 6 * (enemy.damageMultiplier || 1));
        spawnWaveRingEffect(px, poolY + 0.06, pz, 1.55, 0xff6e1c);
      } else if (enemy.pourPoolDone === 1 && prog >= 0.58) {
        enemy.pourPoolDone = 2;
        const fx = enemy.x + sin * 3.1;
        const fz = enemy.z + cos * 3.1;
        const poolY = getGroundHeightAt(fx, enemy.y, fz);
        spawnAshSlagPool(fx, poolY, fz, 1.45, 4.8, 6 * (enemy.damageMultiplier || 1));
        spawnSparkBurst(fx, poolY + 0.18, fz, 12, 'fire');
      }
      if (enemy.brazierTimer <= 0) {
        enemy.brazierPhase = 'recover';
        enemy.brazierTimer = 1.15;
      }
    }

    if (enemy.brazierPhase === 'volley' && enemy.brazierTimer <= 0) {
      const shot = enemy.brazierShot++;
      const lateral = shot === 0 ? 0 : shot === 1 ? -1.45 : 1.45;
      const sin = Math.sin(enemy.facingYaw);
      const cos = Math.cos(enemy.facingYaw);
      const tx = enemy.brazierAimX + lateral * cos;
      const tz = enemy.brazierAimZ - lateral * sin;
      // Каждый мортирный сгусток оставляет горящий очаг на ~4 с при падении!
      spawnAshMortar(
        enemy, enemy.x + sin * 0.24, enemy.y + 0.52, enemy.z + cos * 0.24,
        tx, enemy.brazierAimY, tz, 9, 1.45, 0.92 + shot * 0.06,
        { radius: 1.35, duration: 4.0, dps: 6 }
      );
      spawnSparkBurst(enemy.x + sin * 0.24, enemy.y + 0.52, enemy.z + cos * 0.24, 9, 'fire');
      enemy.jumpPose = -1;
      enemy.attackPose = 0.85;
      enemy.pulsePose = 1;
      enemy.brazierTimer = shot === 2 ? 1.15 : 0.24;
      if (shot === 2) enemy.brazierPhase = 'recover';
    }

    if (enemy.brazierPhase === 'recover') {
      const r = Math.max(0, enemy.brazierTimer / 1.15);
      enemy.attackPose *= Math.max(0, 1 - dt * 6);
      enemy.jumpPose *= r;
      // Сброс давления через заслонки в окне восстановления
      if (Math.random() < 0.22) spawnSmokePuff(enemy.x, enemy.y + 0.35, enemy.z, 2);
      if (enemy.brazierTimer <= 0) {
        enemy.brazierPhase = 'stalk';
        enemy.brazierTimer = 2.4 + Math.random() * 0.5;
        enemy.facingYaw = undefined;
        enemy.attackPose = 0;
        enemy.jumpPose = 0;
      }
    }
    enemy.brazierX = enemy.x;
    enemy.brazierZ = enemy.z;
  },

  die(enemy) {
    const target = enemy.targetPlayer || state.player;
    const yaw = enemy.facingYaw ?? (target ? Math.atan2(target.x - enemy.x, target.z - enemy.z) : 0);
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    const y = getGroundHeightAt(enemy.x, enemy.y, enemy.z);
    enemy.facingYaw = yaw;
    enemy.deathPose = 1.05;
    // Контактный урон от опрокидывания конструкции + широкий разлив лавы (~3.5 м, 6.5 с)
    ashMobBlast(enemy, enemy.x + sin * 0.8, y, enemy.z + cos * 0.8, 1.85, 8, { knockback: 3.5 });
    spawnAshSlagPool(enemy.x, y, enemy.z, 1.85, 6.8, 6 * (enemy.damageMultiplier || 1));
    for (let i = 1; i <= 2; i++) {
      const x = enemy.x + sin * i * 1.25;
      const z = enemy.z + cos * i * 1.25;
      const ground = getGroundHeightAt(x, enemy.y, z);
      if (Math.abs(ground - y) > 0.8) break;
      spawnAshSlagPool(x, ground, z, 1.65 - i * 0.15, 6.6 - i * 0.5, 6 * (enemy.damageMultiplier || 1));
      spawnSparkBurst(x, ground + 0.14, z, 12, 'fire');
    }
    spawnWaveRingEffect(enemy.x, y, enemy.z, 1.85, 0xff5b19);
    spawnSmokePuff(enemy.x + sin * 0.55, y + 0.3, enemy.z + cos * 0.55, 11);
  }
};
