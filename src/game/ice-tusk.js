function buildIceTusk(art) {
  const furLight = 0xb4c2cc;
  const furMid = 0x8798a6;
  const furDark = 0x566675;
  const hoof = 0x26323f;
  const snow = 0xe8fbff;
  const frost = 0xa0def2;
  const ice = 0x59a9d4;
  const blue = 0x2e6aa6;
  const deep = 0x1c3759;
  const cyan = 0x72f4ff;

  const rock = new THREE.IcosahedronGeometry(1, 0);
  const gemGeo = new THREE.OctahedronGeometry(1);
  const sphere = new THREE.SphereGeometry(1, 10, 8);
  const stone = (node, pos, scale, color, rot) => art.part(node, rock, color, pos, rot, scale);
  const gem = (node, pos, scale, color, rot, glow = false) =>
    art.part(node, gemGeo, color, pos, rot, scale, glow);

  // Массивное четвероногое туловище мамонта (обледенелая шерсть и шкура)
  art.joint('trunk', 'body', [0, 1.32, 0]);
  stone('trunk', [0, 0.08, 0.25], [0.92, 0.84, 1.05], furMid, [0.06, 0, 0]);
  stone('trunk', [0, -0.02, -0.68], [0.80, 0.72, 0.88], furDark, [-0.12, 0, 0]);
  stone('trunk', [0, -0.26, 0.12], [0.76, 0.48, 1.12], furLight, [0.04, 0, 0]);
  for (const s of [-1, 1]) {
    stone('trunk', [s * 0.72, -0.24, 0.10], [0.28, 0.42, 1.08], furLight, [0, 0, s * 0.15]);
  }

  // Пластинчатая ледяная броня вдоль спины и гребень из ледяных наростов
  for (let i = 0; i < 4; i++) {
    const z = 0.65 - i * 0.52;
    const y = 0.78 - i * 0.10;
    const w = 0.76 - i * 0.09;
    stone('trunk', [0, y, z], [w, 0.30, 0.40], i % 2 ? frost : ice, [0.16 - i * 0.08, 0, 0]);
    gem('trunk', [0, y + 0.38 - i * 0.04, z - 0.05], [0.18, 0.58 - i * 0.08, 0.24],
      i === 0 ? snow : frost, [-0.24, 0.2 * i, 0]);
    for (const s of [-1, 1]) {
      gem('trunk', [s * (w * 0.62), y + 0.20, z - 0.04], [0.15, 0.38 - i * 0.04, 0.18],
        ice, [-0.2, 0, -s * 0.48]);
    }
  }

  // Хвост
  art.joint('tail', 'trunk', [0, -0.08, -1.44]);
  art.spike('tail', [0, 0, 0], [0, -0.52, -0.22], 0.11, 0.04, furDark, false, 5);
  stone('tail', [0, -0.58, -0.25], [0.11, 0.18, 0.11], furLight);

  // Голова, ледяной шлем, хобот и гигантские бивни из вечного льда
  art.joint('head', 'trunk', [0, 0.24, 1.05]);
  stone('head', [0, 0.02, 0.30], [0.64, 0.60, 0.62], furMid, [0.12, 0, 0]);
  stone('head', [0, 0.36, 0.34], [0.60, 0.40, 0.54], frost, [0.28, 0, 0]);
  gem('head', [0, 0.62, 0.22], [0.22, 0.44, 0.24], snow, [-0.18, 0, 0]);
  gem('head', [0, 0.18, 0.78], [0.28, 0.26, 0.26], ice, [0.35, 0, 0]);

  // Ледяное светящееся кольцо оглушения над головой (видно при станировании после тарана)
  art.joint('stunHalo', 'head', [0, 0.92, 0.28]);
  art.part('stunHalo', new THREE.TorusGeometry(0.68, 0.048, 6, 22), cyan, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], true);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    gem('stunHalo', [Math.cos(a) * 0.72, 0.04, Math.sin(a) * 0.72], [0.11, 0.16, 0.11], snow, [0.3, a, 0.2], true);
  }

  // Хобот (подвижный сустав)
  art.joint('proboscis', 'head', [0, -0.18, 0.76]);
  art.spike('proboscis', [0, 0.05, 0], [0, -0.46, 0.22], 0.24, 0.15, furDark, false, 6);
  art.spike('proboscis', [0, -0.46, 0.22], [0, -0.88, 0.08], 0.15, 0.09, furMid, false, 6);
  art.spike('proboscis', [0, -0.88, 0.08], [0, -0.98, 0.26], 0.09, 0.06, furLight, false, 5);

  for (const s of [-1, 1]) {
    const p = (x, y, z) => [s * x, y, z];
    gem('head', p(0.36, 0.16, 0.66), [0.11, 0.06, 0.05], deep, [0, s * 0.45, s * 0.18]);
    gem('head', p(0.38, 0.16, 0.70), [0.075, 0.032, 0.025], cyan, [0, s * 0.45, s * 0.18], true);
    art.part('head', sphere, furDark, p(0.56, 0.12, 0.12), [0.1, s * 0.3, s * 0.4], [0.14, 0.28, 0.22]);

    const t0 = p(0.30, -0.18, 0.64);
    const t1 = p(0.56, -0.46, 1.12);
    const t2 = p(0.76, -0.28, 1.66);
    const t3 = p(0.84, 0.22, 1.98);
    const t4 = p(0.74, 0.84, 2.02);
    art.spike('head', t0, t1, 0.18, 0.155, blue, false, 6);
    art.spike('head', t1, t2, 0.155, 0.125, ice, false, 6);
    art.spike('head', t2, t3, 0.125, 0.075, frost, false, 5);
    art.spike('head', t3, t4, 0.075, 0, snow, true, 4);
    art.spike('head', t1, [t1[0], t1[1] - 0.28, t1[2] + 0.04], 0.045, 0, snow, false, 4);
    art.spike('head', t2, [t2[0], t2[1] - 0.24, t2[2]], 0.038, 0, frost, false, 4);

    stone('trunk', p(0.84, 0.30, 0.56), [0.42, 0.56, 0.54], frost, [0.12, s * 0.22, s * 0.24]);
    gem('trunk', p(1.02, 0.54, 0.54), [0.18, 0.42, 0.20], snow, [0, 0, -s * 0.52]);
  }

  // Светящаяся голубовато-белая дуга рассечения (видна при Взмахе бивнями)
  art.joint('slashArc', 'trunk', [0, 0.12, 1.15]);
  art.part('slashArc', new THREE.TorusGeometry(2.15, 0.16, 5, 22, Math.PI * 1.15),
    cyan, [0, 0, 0], [Math.PI / 2, 0, -Math.PI * 0.58], [1, 1, 0.28], 'veil');
  art.part('slashArc', new THREE.TorusGeometry(2.22, 0.06, 5, 22, Math.PI * 1.05),
    snow, [0, 0.03, 0], [Math.PI / 2, 0, -Math.PI * 0.52], [1, 1, 0.35], true);

  // Венец острых ледяных шипов вокруг копыт (вырывается из земли при Ледниковом топоте)
  art.joint('stompSpikes', 'body', [0, 0.02, 0.25]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = 1.85 + (i % 2) * 0.25;
    const h = 1.05 + (i % 2) * 0.35;
    art.spike('stompSpikes',
      [Math.cos(a) * r, 0, Math.sin(a) * r],
      [Math.cos(a) * (r + 0.42), h, Math.sin(a) * (r + 0.42)],
      0.24, 0.01, i % 2 ? snow : cyan, true, 4);
  }

  // Четыре массивные ноги с тяжёлыми шипованными копытами
  const legs = [];
  for (const front of [true, false]) {
    for (const s of [-1, 1]) {
      const name = (front ? 'fore' : 'hind') + (s < 0 ? 'Left' : 'Right');
      art.joint(name, 'trunk', [s * (front ? 0.62 : 0.54), -0.14, front ? 0.62 : -0.78]);
      stone(name, [0, -0.34, 0], [0.34, 0.46, 0.36], furMid);
      stone(name, [0, -0.74, 0.04], [0.30, 0.36, 0.32], furDark);
      gem(name, [s * 0.08, -0.48, 0.26], [0.18, 0.24, 0.15], ice, [0.15, 0, 0]);
      stone(name, [0, -1.04, 0.08], [0.34, 0.20, 0.38], hoof);
      for (let c = -1; c <= 1; c++) {
        gem(name, [c * 0.14, -1.10, 0.36], [0.075, 0.08, 0.16], frost);
      }
      legs.push({ name, front, s });
    }
  }

  return (joints, pose) => {
    const t = pose.time;
    const rear = Math.max(0, pose.jump);           // Вставание на дыбы (Ледниковый топот)
    const charge = Math.max(0, -pose.jump);        // Приседание/таран
    const sweep = pose.attack;                     // Замах и рассекающий круговой удар бивнями
    const stun = Math.max(0, pose.pulse - 1);      // Станирование после удара в стену
    const stompImpact = pose.pulse > 0.72 && pose.pulse <= 1.0 && rear < 0.25 && charge < 0.25
      ? (pose.pulse - 0.72) / 0.28 : 0;
    const galloping = charge > 0.82;
    const scraping = charge > 0.15 && charge <= 0.82;

    // Корпус: тяжёлая переваливающаяся поступь, высокое вставание на дыбы, наклон при таране
    const walkBob = Math.pow(Math.abs(pose.stride), 1.4) * 0.075;
    joints.trunk.position.y =
      1.32 + 0.62 * rear - 0.18 * charge - 0.16 * stompImpact + walkBob;
    joints.trunk.rotation.x =
      -0.78 * rear + 0.22 * charge + 0.18 * stompImpact + 0.05 * Math.abs(pose.stride);
    joints.trunk.rotation.y = 0.42 * sweep;
    joints.trunk.rotation.z =
      0.095 * pose.stride + 0.16 * Math.sin(t * 16) * stun;

    // Голова и хобот
    joints.head.rotation.x =
      -0.28 * rear + 0.42 * charge + 0.38 * stun + 0.14 * stompImpact;
    joints.head.rotation.y =
      0.82 * sweep + 0.42 * Math.sin(t * 12) * stun;
    joints.head.rotation.z = 0.18 * sweep + 0.22 * Math.cos(t * 12) * stun;
    joints.proboscis.rotation.x =
      -0.72 * rear + 0.32 * charge + 0.24 * Math.sin(t * 3.8) + 0.35 * stun;
    joints.tail.rotation.x = 0.35 * charge + 0.16 * Math.sin(t * 4.2);

    // Кольцо оглушения над головой
    joints.stunHalo.visible = stun > 0.12;
    if (joints.stunHalo.visible) {
      joints.stunHalo.rotation.y = t * 5.8;
      joints.stunHalo.rotation.x = Math.sin(t * 4.5) * 0.18;
      joints.stunHalo.scale.setScalar(0.85 + Math.min(0.3, stun * 0.35));
    }

    // Светящаяся дуга рассечения во время активного взмаха бивнями
    const slashVis = sweep > -0.35 && sweep < 0.98 && Math.abs(sweep) > 0.08 && pose.pulse > 0.45;
    joints.slashArc.visible = slashVis;
    if (slashVis) {
      joints.slashArc.rotation.y = sweep * 0.85;
      joints.slashArc.scale.setScalar(0.82 + Math.max(0, 1 - Math.abs(sweep)) * 0.35);
    }

    // Венец острых ледяных шипов при ударе топота
    joints.stompSpikes.visible = stompImpact > 0.04;
    if (joints.stompSpikes.visible) {
      const sp = Math.min(1, stompImpact * 1.4);
      joints.stompSpikes.scale.set(0.75 + sp * 0.45, sp, 0.75 + sp * 0.45);
    }

    // 4 массивные ноги: тяжёлая поступь, скрежет копытом перед рывком, мощный галоп в таране, подъём на дыбах
    for (const { name, front, s } of legs) {
      if (galloping) {
        const gPhase = t * 14 + (front ? 0 : Math.PI) + (s > 0 ? 0.28 : 0);
        joints[name].rotation.x = Math.sin(gPhase) * (front ? 0.68 : 0.56);
      } else if (scraping && front && s > 0) {
        // Правая передняя нога скребёт лёд перед таранным прорывом
        joints[name].rotation.x = 0.32 + Math.sin(t * 16) * 0.42;
      } else {
        const step = pose.stride * s * (front ? 1 : -1);
        joints[name].rotation.x = front
          ? 0.48 * step - 1.05 * rear + 0.28 * charge + 0.24 * stompImpact
          : 0.40 * step + 0.55 * rear - 0.20 * charge;
      }
    }
  };
}

const ICE_TUSK_CHARGE_WINDUP = 0.72;
const ICE_TUSK_CHARGE_TIME = 1.05;
const ICE_TUSK_CHARGE_SPEED = 10.6;
const ICE_TUSK_STUN_TIME = 1.65;
const ICE_TUSK_STOMP_WINDUP = 0.68;
const ICE_TUSK_STOMP_RADIUS = 3.7;
const ICE_TUSK_SWEEP_WINDUP = 0.42;
const ICE_TUSK_SWEEP_TIME = 0.34;
const ICE_TUSK_RECOVER = 0.55;

const ICE_TUSK = {
  hp: 78,
  speed: 2.35,
  radius: 1.28,

  init(enemy) {
    enemy.tusk = {
      phase: 'stalk',
      timer: 0,
      chargeCd: 2.6 + Math.random() * 1.4,
      stompCd: 2.0 + Math.random() * 1.2,
      sweepCd: 1.0,
      dirX: 0,
      dirZ: 1,
      hitUnits: new Set(),
      breathAccum: 0,
      stompFlash: 0
    };
  },

  move(enemy, target, dt, motion) {
    const ai = enemy.tusk;
    if (ai.phase === 'charge') {
      motion.navigate = false;
      motion.vx = ai.dirX * ICE_TUSK_CHARGE_SPEED;
      motion.vz = ai.dirZ * ICE_TUSK_CHARGE_SPEED;
      return;
    }
    if (ai.phase !== 'stalk') {
      motion.navigate = false;
      motion.vx = motion.vz = 0;
    }
  },

  step(enemy, target, dt, groundY, dist, blocked) {
    const ai = enemy.tusk;
    ai.timer -= dt;
    ai.chargeCd -= dt;
    ai.stompCd -= dt;
    ai.sweepCd -= dt;
    ai.stompFlash = Math.max(0, ai.stompFlash - dt * 2.2);
    iceMobGround(enemy, groundY, dt);

    const floor = groundY > state.lavaY + 0.05 ? groundY : enemy.y;
    const yaw = Math.atan2(target.x - enemy.x, target.z - enemy.z);

    switch (ai.phase) {
      case 'stalk': {
        enemy.weak = 0;
        enemy.facingYaw = (enemy.facingYaw ?? yaw) + angleDiff(yaw, enemy.facingYaw ?? yaw) * Math.min(1, dt * 3.2);
        enemy.attackPose = 0;
        enemy.jumpPose = 0;
        enemy.pulsePose = ai.stompFlash > 0 ? 0.72 + ai.stompFlash * 0.28 : 0;

        // Тяжёлая поступь: облачка морозного дыхания и снежной пыли под копытами
        ai.breathAccum += dt * (enemy.moveAmount > 0.2 ? 2.4 : 1.1);
        if (ai.breathAccum >= 1 && dist < 24) {
          ai.breathAccum -= 1;
          const fx = Math.sin(enemy.facingYaw), fz = Math.cos(enemy.facingYaw);
          spawnSparkBurst(enemy.x + fx * 1.35, enemy.y + 1.1, enemy.z + fz * 1.35, 3, 'steam');
          if (enemy.moveAmount > 0.2) {
            spawnSparkBurst(enemy.x, floor + 0.1, enemy.z, 3, 'steam');
          }
        }
        if (Math.abs(target.y - enemy.y) > 2.4) break;

        // 2. Подготовка к рывку -> 3. Стремительный таран
        if (ai.chargeCd <= 0 && dist >= 4.6 && dist <= 13.5) {
          const inv = 1 / Math.max(0.001, dist);
          ai.dirX = (target.x - enemy.x) * inv;
          ai.dirZ = (target.z - enemy.z) * inv;
          enemy.facingYaw = Math.atan2(ai.dirX, ai.dirZ);
          ai.phase = 'charge-windup';
          ai.timer = ICE_TUSK_CHARGE_WINDUP;
          ai.hitUnits.clear();
          showIceMobLane(enemy, enemy.facingYaw, ICE_TUSK_CHARGE_SPEED * ICE_TUSK_CHARGE_TIME, 2.7, ICE_TUSK_CHARGE_WINDUP);
          break;
        }

        // Ледниковый топот — раскол земли и венец ледяных шипов
        if (ai.stompCd <= 0 && dist <= 4.0) {
          enemy.facingYaw = yaw;
          ai.phase = 'stomp-windup';
          ai.timer = ICE_TUSK_STOMP_WINDUP;
          iceMobWarning(enemy.x, floor, enemy.z, ICE_TUSK_STOMP_RADIUS, ICE_TUSK_STOMP_WINDUP);
          break;
        }

        // Взмах бивнями — рассекающий круговой удар вблизи
        if (ai.sweepCd <= 0 && dist <= 3.1) {
          enemy.facingYaw = yaw;
          ai.dirX = Math.sin(yaw);
          ai.dirZ = Math.cos(yaw);
          ai.phase = 'sweep-windup';
          ai.timer = ICE_TUSK_SWEEP_WINDUP;
          ai.hitUnits.clear();
          break;
        }
        break;
      }

      case 'charge-windup': {
        const p = 1 - Math.max(0, ai.timer) / ICE_TUSK_CHARGE_WINDUP;
        enemy.jumpPose = -0.75 * p;
        enemy.pulsePose = 0.5 * p;
        if (Math.random() < 0.45) spawnSparkBurst(enemy.x, floor + 0.12, enemy.z, 3, 'steam');
        if (ai.timer <= 0) {
          clearIceMobAim(enemy);
          ai.phase = 'charge';
          ai.timer = ICE_TUSK_CHARGE_TIME;
          spawnSparkBurst(enemy.x, floor + 0.25, enemy.z, 14, 'takeoff');
        }
        break;
      }

      case 'charge': {
        enemy.jumpPose = -0.95;
        enemy.pulsePose = 0.7;
        if (Math.random() < 0.5) spawnSparkBurst(enemy.x, floor + 0.15, enemy.z, 3, 'steam');

        for (const unit of getLivingPlayers()) {
          if (ai.hitUnits.has(unit)) continue;
          if (Math.abs(unit.y - floor) < 2.0 && Math.hypot(unit.x - enemy.x, unit.z - enemy.z) < 2.1) {
            ai.hitUnits.add(unit);
            iceMobPulse(enemy, enemy.x, floor, enemy.z, 2.35, 18, { slow: 1.6, shove: 10.5 });
            triggerScreenShake(0.28);
            spawnWaveRingEffect(enemy.x, floor + 0.2, enemy.z, 2.2, 0x8ef2ff);
          }
        }

        // 4. Удар и станирование: обрушение наледи + вращающееся кольцо оглушения
        if (blocked) {
          ai.phase = 'stun';
          ai.timer = ICE_TUSK_STUN_TIME;
          ai.chargeCd = 5.2;
          enemy.weak = 1;
          triggerScreenShake(0.38);
          spawnWaveRingEffect(enemy.x, floor + 0.2, enemy.z, 2.6, 0xa8f4ff);
          spawnSparkBurst(enemy.x, enemy.y + 1.8, enemy.z, 26, 'steam');
          spawnSmokePuff(enemy.x, floor + 0.5, enemy.z, 8);
          break;
        }
        if (ai.timer <= 0) {
          ai.phase = 'recover';
          ai.timer = ICE_TUSK_RECOVER;
          ai.chargeCd = 4.6;
        }
        break;
      }

      case 'stun': {
        const s = Math.max(0, ai.timer) / ICE_TUSK_STUN_TIME;
        enemy.jumpPose = -0.25 * s;
        enemy.attackPose = 0;
        enemy.pulsePose = 1.65;
        if (Math.random() < 0.22) spawnSparkBurst(enemy.x, enemy.y + 2.0, enemy.z, 2, 'steam');
        if (ai.timer <= 0) {
          enemy.weak = 0;
          ai.phase = 'stalk';
        }
        break;
      }

      case 'stomp-windup': {
        const p = 1 - Math.max(0, ai.timer) / ICE_TUSK_STOMP_WINDUP;
        enemy.jumpPose = Math.sin(p * Math.PI * 0.5);
        enemy.pulsePose = 0.62 * p;
        if (Math.random() < 0.35) spawnSparkBurst(enemy.x, enemy.y + 1.5, enemy.z, 2, 'steam');
        if (ai.timer <= 0) {
          iceMobPulse(enemy, enemy.x, floor, enemy.z, ICE_TUSK_STOMP_RADIUS, 19, {
            slow: 2.3, shove: 5.5, vertical: 2.4
          });
          spawnWaveRingEffect(enemy.x, floor + 0.1, enemy.z, ICE_TUSK_STOMP_RADIUS, 0x7ef0ff);
          spawnSparkBurst(enemy.x, floor + 0.22, enemy.z, 30, 'steam');
          triggerScreenShake(0.36);
          ai.stompFlash = 1.0;
          enemy.jumpPose = 0;
          enemy.pulsePose = 1.0;
          ai.phase = 'recover';
          ai.timer = ICE_TUSK_RECOVER + 0.2;
          ai.stompCd = 4.8 + Math.random() * 1.4;
        }
        break;
      }

      case 'sweep-windup': {
        const p = 1 - Math.max(0, ai.timer) / ICE_TUSK_SWEEP_WINDUP;
        enemy.attackPose = -0.95 * p;
        enemy.pulsePose = 0.38 * p;
        if (ai.timer <= 0) {
          ai.phase = 'sweep';
          ai.timer = ICE_TUSK_SWEEP_TIME;
          const cx = enemy.x + ai.dirX * 1.35;
          const cz = enemy.z + ai.dirZ * 1.35;
          for (const unit of getLivingPlayers()) {
            if (Math.abs(unit.y - floor) > 1.8) continue;
            const dx = unit.x - enemy.x, dz = unit.z - enemy.z;
            if (Math.hypot(unit.x - cx, unit.z - cz) <= 2.2 && dx * ai.dirX + dz * ai.dirZ > -0.3) {
              iceMobPulse(enemy, enemy.x, floor, enemy.z, 3.4, 15, { slow: 1.3, shove: 7.5 });
              break;
            }
          }
          spawnWaveRingEffect(cx, floor + 0.45, cz, 2.2, 0x9cf4ff);
          spawnSparkBurst(cx, floor + 0.7, cz, 16, 'steam');
        }
        break;
      }

      case 'sweep': {
        const t = 1 - Math.max(0, ai.timer) / ICE_TUSK_SWEEP_TIME;
        enemy.attackPose = lerp(-0.95, 1.15, t);
        enemy.pulsePose = 0.65;
        if (ai.timer <= 0) {
          ai.phase = 'recover';
          ai.timer = 0.38;
          ai.sweepCd = 2.4;
        }
        break;
      }

      case 'recover': {
        const r = Math.max(0, ai.timer) / ICE_TUSK_RECOVER;
        enemy.jumpPose *= Math.max(0, 1 - dt * 10);
        enemy.attackPose *= Math.max(0, 1 - dt * 8);
        enemy.pulsePose = ai.stompFlash > 0 ? 0.72 + ai.stompFlash * 0.28 : 0.3 * r;
        if (ai.timer <= 0) ai.phase = 'stalk';
        break;
      }
    }
  },

  die(enemy) {
    // Обрушение при гибели — разрушение ледяного панциря
    const floor = enemy.groundY ?? getGroundHeightAt(enemy.x, enemy.y, enemy.z);
    spawnWaveRingEffect(enemy.x, floor + 0.25, enemy.z, 3.3, 0x8ef2ff);
    spawnSparkBurst(enemy.x, enemy.y + 1.0, enemy.z, 40, 'steam');
    spawnSmokePuff(enemy.x, floor + 0.5, enemy.z, 16);
  }
};
