/* ==========================================================================
   Отрисовка игрового кадра:
   анимация героя «Угленосец», положение камеры, LOD-анимация 12 типов мобов
   и 9 боссов, обновление 3D-буферов оружия, снарядов, лута, частиц и HUD
   ========================================================================== */

const DOM_CACHE = {
  healthBar: getById('hb'),
  xpBar: getById('xb'),
  statsText: getById('st'),
  coopPartyHud: getById('coopPartyHud'),
  offscreenIndicators: getById('offscreenIndicators'),
  pingOverlayContainer: getById('pingOverlayContainer'),
  bossBarFill: getById('bossBarFill'),
  bossHpText: getById('bossHpText'),
  bossHpContainer: getById('bossHp')
};

const _projectileDummyObj = new THREE.Object3D();
const _tempVec3 = new THREE.Vector3();
const mobPose = { time: 0, stride: 0, attack: 0, jump: 0, pulse: 0 };
const swarmCounts = { ash: 0, ice: 0, void: 0 };
const swarmTintCol = new THREE.Color();

const cameraBlockIndices = [];
const CAMERA_CLEARANCE = 0.22;

function getCameraClearFraction(x, y, z, dx, dy, dz) {
  // Окрестность 3×3 вокруг середины луча покрывает плечо до 7.5 м с запасом.
  collectNearbyBlocks(x + dx * 0.5, z + dz * 0.5, Math.floor((y + dy * 0.5) / 14), cameraBlockIndices);
  const padding = CAMERA_CLEARANCE;
  let clear = 1;
  for (const index of cameraBlockIndices) {
    const block = blocks[index];
    let enter = 0;
    let exit = clear;
    for (let axis = 0; axis < 3; axis++) {
      const start = axis === 0 ? x : axis === 1 ? z : y;
      const delta = axis === 0 ? dx : axis === 1 ? dz : dy;
      const lo = block[2 * axis] - padding;
      const hi = block[2 * axis + 1] + padding;
      if (Math.abs(delta) < 1e-8) {
        if (start < lo || start > hi) {
          exit = -1;
          break;
        }
      } else {
        const a = (lo - start) / delta;
        const b = (hi - start) / delta;
        enter = Math.max(enter, Math.min(a, b));
        exit = Math.min(exit, Math.max(a, b));
        if (enter > exit) break;
      }
    }
    if (enter > exit) continue;
    if (block[7] === 8) {
      const alongX = block[8] !== 0;
      const dir = alongX ? block[8] : block[9];
      const axis = alongX ? 0 : 2;
      const edge = axis + (dir < 0 ? 1 : 0);
      const grade = dir * block[10] / (block[axis + 1] - block[axis]);
      const relativeY = y - block[5] - padding + ((alongX ? x : z) - block[edge]) * grade;
      const slope = dy + (alongX ? dx : dz) * grade;
      if (relativeY + slope * enter > 0) {
        if (relativeY + slope * exit > 0) continue;
        enter = -relativeY / slope;
      }
    }
    clear = Math.min(clear, enter);
  }
  return clear;
}

const LOD_DISTANCE = 32;

let lastBossWidthText = '';
let lastBossHpText = '';
let lastBossNameText = '';
let lastBossShownState = 0;

/**
 * Отрисовывает один кадр активного забега.
 * @param {number} dt шаг времени кадра (с)
 */
function renderGameFrame(dt) {
  const player = state.player;
  const time = state.elapsedTime;
  getById('vignette').classList.toggle('void-dim', player.voidShadeTimer > 0);

  // Позиция, поворот и процедурная анимация героя «Угленосец» (бег, прыжки, двойной прыжок, подкат)
  playerMesh.position.set(player.x, player.y, player.z);
  playerMesh.rotation.y = state.facingAngle;
  playerMesh.scale.setScalar(typeof PLAYER_MODEL_SCALE === 'number' ? PLAYER_MODEL_SCALE : 0.91);
  const isPlayerInEmber = !!(
    state.playerEmber &&
    (state.playerEmber.active || state.playerEmber.lostInLava)
  );
  playerMesh.visible = isPlayerInEmber
    ? false
    : state.invulnerabilityTimer > 0
      ? ((time * 24) | 0) % 2 === 0
      : true;
  if (typeof updatePlayerAnimation === 'function') {
    updatePlayerAnimation(dt);
  }

  lavaMesh.position.y = state.lavaY;
  if (typeof updateEnvironmentVisuals === 'function') {
    updateEnvironmentVisuals(time, dt);
  }
  const outsideKeep = isOutsideKeep(player);
  const fortress = state.campaignModeId === 'fortress_12';
  updateCourtyardLabels(player);
  if ((outsideKeep || fortress) && state.towerId === 'ash') {
    scene.fog.density *= outsideKeep ? 0.52 : 0.62;
    TOWER_SHADER_UNIFORMS.ashLavaSea.uFogDensity.value = scene.fog.density;
  }
  lavaLight.position.set(player.x * 0.3, Math.max(state.lavaY, player.y - 6) + 2, player.z * 0.3);
  rimLight.position.set(
    player.x - Math.sin(state.cameraYaw) * 3,
    player.y + 2,
    player.z - Math.cos(state.cameraYaw) * 3
  );

  // Камера с защитой от выхода за стены башни и тряской экрана
  const cosPitch = Math.cos(state.cameraPitch);
  const cameraDistance = outsideKeep || fortress ? 7.5 : 6;
  let camX = player.x + Math.sin(state.cameraYaw) * cosPitch * cameraDistance;
  let camZ = player.z + Math.cos(state.cameraYaw) * cosPitch * cameraDistance;
  const camRadial = hypot2D(camX, camZ);
  const maxCamR = (typeof TOWER_PLAYER_CLAMP_RADIUS !== 'undefined' ? TOWER_PLAYER_CLAMP_RADIUS : 29.4) + 0.2;
  if (!fortress && !outsideKeep && camRadial > maxCamR) {
    camX *= maxCamR / camRadial;
    camZ *= maxCamR / camRadial;
  }
  // Чувство скорости (Megabonk): FOV слегка расширяется на быстром скольжении/граинде
  const speedForFov =
    hypot2D(player.slopeVelX || 0, player.slopeVelZ || 0) +
    (state.slideTimer > 0 ? 5 : 0) +
    (player.grind ? 10 : 0);
  const targetFov = (outsideKeep ? 74 : 70) + Math.min(13, Math.max(0, speedForFov - 9) * 0.85);
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 5);
    camera.updateProjectionMatrix();
  }

  const focusY = player.y + 1;
  let camY = focusY + Math.sin(state.cameraPitch) * cameraDistance;
  if (state.screenShake > 0) {
    camX += Math.sin(time * 30) * state.screenShake * 0.3;
    camY += Math.cos(time * 30) * state.screenShake * 0.2;
    state.screenShake *= 0.9;
  }
  if (fortress) {
    const viewFloor = Math.floor(focusY / 14);
    for (const batch of towerInstancedGroup.children) {
      const floor = batch.userData.fortressFloor;
      if (floor !== undefined) batch.visible = floor * 14 + 8 > state.lavaY && (outsideKeep || floor <= viewFloor + 2);
    }
    let dx = camX - player.x;
    const dy = camY - focusY;
    let dz = camZ - player.z;
    const horizontal = hypot2D(dx, dz);
    if (horizontal > cameraDistance) {
      dx *= cameraDistance / horizontal;
      dz *= cameraDistance / horizontal;
    }
    const clear = getCameraClearFraction(player.x, focusY, player.z, dx, dy, dz);
    const previous = state.cameraClearFraction ?? 1;
    const fraction = Math.min(clear, previous + (1 - previous) * Math.min(1, dt * 7));
    state.cameraClearFraction = fraction;
    // В упоре модель не должна занимать весь экран, а lookAt — вырождаться.
    if (fraction < 0.12) playerMesh.visible = false;
    const arm = Math.max(0.005, fraction);
    camX = player.x + dx * arm;
    camY = focusY + dy * arm;
    camZ = player.z + dz * arm;
  }
  camera.position.set(camX, camY, camZ);
  camera.lookAt(player.x, focusY, player.z);

  // Отрисовка и анимация всех активных врагов (включая единый THREE.InstancedMesh для роя 's' до 400 мобов)
  let activeEliteMarkers = 0;
  swarmCounts.ash = swarmCounts.ice = swarmCounts.void = 0;
  swarmTime.value = time;

  for (let ei = 0; ei < state.enemies.length; ei++) {
    const enemy = state.enemies[ei];
    const baseStats = ENEMY_TYPES[enemy.type];
    const faceTarget = enemy.targetPlayer || player;

    // Рендеринг мелких мобов роя (type === 's') через единый THREE.InstancedMesh по примеру блоков башни
    if (enemy.type === 's' && !enemy.mesh) {
      const bId = enemy.towerId || state.towerId || 'ash';
      const instMesh = swarmInstancedMeshByBiome[bId];
      const idx = swarmCounts[bId];
      if (idx < MAX_ENEMIES_LIMIT) {
        const eliteScale = enemy.eliteScale || 1;
        const hasWings = bId === 'ice' || bId === 'void';
        const hoverBoost = hasWings ? 0.36 + Math.sin(time * 6.5 + enemy.x) * 0.14 : 0;
        const baseScale = typeof getMobModelScale === 'function' ? getMobModelScale(bId, 's') : baseStats.scale;
        const sY = baseScale * (enemy.scaleY || 1) * eliteScale;
        const sXZ = baseScale * (enemy.scaleXZ || 1) * eliteScale;

        _projectileDummyObj.position.set(
          enemy.x,
          enemy.y + (bId === 'ash'
            ? baseScale * 1.02 * (enemy.scaleY || 1) * eliteScale
            : enemy.mobProfile ? 0 : baseStats.radius + hoverBoost + (eliteScale - 1) * baseScale),
          enemy.z
        );
        const toward = Math.atan2(faceTarget.x - enemy.x, faceTarget.z - enemy.z);
        const yaw = enemy.mobProfile ? (enemy.facingYaw ?? toward)
          : hasWings ? toward : time * 0.35 + enemy.x * 0.5;
        _projectileDummyObj.rotation.set(
          enemy.pitch || 0, yaw, enemy.roll || (hasWings ? Math.sin(time * 7 + enemy.x) * 0.12 : 0), 'YXZ'
        );
        _projectileDummyObj.scale.set(sXZ, sY, sXZ);
        _projectileDummyObj.updateMatrix();
        instMesh.setMatrixAt(idx, _projectileDummyObj.matrix);

        if (enemy.burnTimer > 0) {
          swarmTintCol.setHex(0xff6820);
        } else if (enemy.slowTimer > 0) {
          swarmTintCol.setHex(0x68dcff);
        } else if ((enemy.pullTimer || 0) > 0) {
          swarmTintCol.setHex(0xd878ff);
        } else if (enemy.eliteType === 'armor') {
          swarmTintCol.setHex(0x88c8ff);
        } else if (enemy.eliteType === 'swift') {
          swarmTintCol.setHex(0xffe868);
        } else if (enemy.eliteType === 'volt') {
          swarmTintCol.setHex(0xff6878);
        } else {
          swarmTintCol.setScalar(1 + (enemy.pulsePose || 0) * 0.28);
        }
        instMesh.setColorAt(idx, swarmTintCol);
        swarmCounts[bId] = idx + 1;
      }

      if (enemy.eliteType && activeEliteMarkers < eliteMarkerSprites.length) {
        const eliteScale = enemy.eliteScale || 1;
        const marker = eliteMarkerSprites[activeEliteMarkers++];
        marker.visible = true;
        marker.material = ELITE_MARKER_MATERIALS[enemy.eliteType];
        marker.position.set(
          enemy.x,
          (typeof getEnemyVisualTopY === 'function' ? getEnemyVisualTopY(enemy) + 0.85 : enemy.y + baseStats.radius * 2 * eliteScale + 1.4),
          enemy.z
        );
        marker.material.rotation = time * 1.2;
        marker.scale.setScalar(2.15 + Math.sin(time * 6.5 + ei) * 0.32);
      }
      continue;
    }

    if (!enemy.mesh) continue;

    const ud = enemy.mesh.userData;
    const dx = faceTarget.x - enemy.x;
    const dz = faceTarget.z - enemy.z;
    const dist2D = Math.hypot(dx, dz);
    const dy = player.y - enemy.y;
    const dist3D = Math.sqrt(dx * dx + dz * dz + dy * dy);

    const newTintState = enemy.burnTimer > 0 ? 2 : enemy.slowTimer > 0 ? 1 : 0;
    if (newTintState !== enemy.tintState) {
      enemy.tintState = newTintState;
      ud.tintState = newTintState;
      // Сплошное свечение скрывает рельеф и рисунок литых пластин.
      applyStatusTint(ud.tintMats, newTintState, enemy.type === 'b' ? 0.075 : 0.3);
    }

    const lodTier = dist3D > LOD_DISTANCE ? 1 : 0;
    if (lodTier !== enemy.lodTier) {
      enemy.lodTier = lodTier;
      for (const lodObj of ud.lodObjs) {
        lodObj.visible = !lodTier;
      }
    }

    if (enemy.type === 'b') {
      if (enemy.bolts && enemy.bolts.length) {
        updateBoltList(enemy.bolts, dt);
      }
      const focus = ud.iceFocus || ud.voidFocus;
      if (focus) {
        const charging = enemy.volleyTime || enemy.bossState === 'windup' ||
          enemy.bossState === 'windSlam' || enemy.bossState === 'windSweep';
        focus.rotation.z += dt * (charging ? 4 : enemy.weak ? 0 : 0.55);
        focus.scale.setScalar(charging ? 1.075 + Math.sin(time * 15) * 0.075 : 1);
      }
      if (enemy.bkind === 'golem') {
        renderGolemBoss(enemy, ud, dt);
      } else if (enemy.bkind === 'womb') {
        renderWombBoss(enemy, ud, dt, lodTier);
      } else {
        renderKolossBoss(enemy, ud, dt);
      }
    } else if (enemy.type === 's') {
      const hasWings = ud.towerId !== 'ash';
      const eliteScale = enemy.eliteScale || 1;
      const hover = hasWings ? 0.36 + Math.sin(time * 6.5 + enemy.x) * 0.14 : 0;
      const yOffset = ud.towerId === 'ash'
        ? ud.rootScale * 1.02 * (enemy.scaleY || 1) * eliteScale
        : enemy.mobProfile ? 0 : baseStats.radius + hover + (eliteScale - 1) * ud.rootScale;
      enemy.mesh.position.set(enemy.x, enemy.y + yOffset, enemy.z);
      enemy.mesh.rotation.set(
        0, hasWings ? Math.atan2(dx, dz) : time * 0.35 + enemy.x * 0.5,
        hasWings ? Math.sin(time * 7 + enemy.x) * 0.12 : 0
      );
    } else if (enemy.mobProfile) {
      enemy.mesh.position.set(enemy.x, enemy.y, enemy.z);
      enemy.mesh.rotation.set(enemy.pitch || 0, enemy.facingYaw ?? Math.atan2(dx, dz), enemy.roll || 0, 'YXZ');
      mobPose.time = time + enemy.x * 0.23;
      mobPose.stride = Math.sin(mobPose.time * enemy.mobProfile.speed * 2.5) * (enemy.moveAmount || 0);
      mobPose.gait = enemy.gaitPhase;
      mobPose.attack = enemy.attackPose || 0;
      mobPose.jump = enemy.jumpPose || 0;
      mobPose.pulse = enemy.pulsePose || 0;
      ud.animate?.(ud.joints, mobPose);
      ud.glow.color.setScalar(1 + mobPose.pulse * 0.24);
      if (ud.shield) {
        ud.shield.visible = !!enemy.shield;
        if (ud.shield.visible) ud.shield.rotation.y = time * 0.8;
      }
      mobPose.gait = undefined;
    } else if (enemy.type === 'r') {
      enemy.mesh.position.set(enemy.x, enemy.y + baseStats.radius, enemy.z);
      enemy.mesh.rotation.set(0, Math.atan2(dx, dz), 0);
      const pulse = (enemy.surgeLevel || 0) + (enemy.flashIntensity || 0) * 0.075;
      mobPose.time = time + enemy.x * 0.23;
      mobPose.pulse = pulse;
      if (ud.animate) ud.animate(ud.joints, mobPose);
      ud.glow.color.setScalar(1 + pulse * 0.36);
      ud.shield.visible = !!enemy.shield;
      ud.shield.rotation.y = time * 0.8;
      if (enemy.bolts && enemy.bolts.length) updateBoltList(enemy.bolts, dt);
    } else if (enemy.type === 'l') {
      enemy.mesh.position.set(enemy.x, enemy.y, enemy.z);
      enemy.mesh.rotation.y = Math.atan2(dx, dz);
      mobPose.time = time + enemy.x * 0.23;
      mobPose.stride = Math.sin(mobPose.time * 9);
      mobPose.jump = enemy.jumpState === 'crouch'
        ? -easeInOutQuad(Math.min(1, enemy.jumpTimer / 0.28))
        : enemy.jumpState === 'air'
          ? 1
          : enemy.jumpState === 'land'
            ? -Math.max(0, 1 - enemy.jumpTimer / 0.34) * 0.8
            : 0;
      if (ud.animate) ud.animate(ud.joints, mobPose);
      if (enemy.shake > 0.001) {
        enemy.shake *= Math.exp(-dt * 9);
        enemy.mesh.position.x += (Math.random() - 0.5) * enemy.shake;
        enemy.mesh.position.z += (Math.random() - 0.5) * enemy.shake;
      }
    } else if (enemy.type === 't') {
      enemy.mesh.position.set(enemy.x, enemy.y + 0.02, enemy.z);
      enemy.mesh.rotation.y = Math.atan2(dx, dz);

      if (lodTier === 0 || dist2D < 45) {
        ud.atkTimer -= dt;
        ud.atkT += dt;

        if (ud.atkState === 'idle' && ud.atkTimer <= 0 && dist2D < 12) {
          ud.atkState = 'windup';
          ud.atkT = 0;
        } else if (ud.atkState === 'windup' && ud.atkT > 0.55) {
          ud.atkState = 'slam';
          ud.atkT = 0;
          ud.impacted = false;
        } else if (ud.atkState === 'slam') {
          if (!ud.impacted && ud.atkT > 0.12) {
            ud.impacted = true;
            if (dist2D < 4.5 && Math.abs(player.y - enemy.y) < 3) {
              damagePlayer(17 * (enemy.damageMultiplier || 1));
              if (state.towerId === 'ice') {
                state.chillTimer = Math.max(state.chillTimer, 2.2);
              }
            }
            spawnFireLandingRing(enemy.x, enemy.y + 0.05, enemy.z);
            triggerScreenShake(0.35);
            ud.shake = 0.15;
          }
          if (ud.atkT > 0.22) {
            ud.atkState = 'recover';
            ud.atkT = 0;
          }
        } else if (ud.atkState === 'recover' && ud.atkT > 0.7) {
          ud.atkState = 'idle';
          ud.atkT = 0;
          ud.atkTimer = 2.5 + Math.random() * 2;
        }

        mobPose.time = time + enemy.x * 0.23;
        mobPose.stride = Math.sin(mobPose.time * baseStats.speed * 2.5);
        mobPose.attack = ud.atkState === 'windup'
          ? -easeInOutQuad(Math.min(1, ud.atkT / 0.55))
          : ud.atkState === 'slam'
            ? 2 * Math.pow(Math.min(1, ud.atkT / 0.22), 2) - 1
            : ud.atkState === 'recover'
              ? 1 - easeInOutQuad(Math.min(1, ud.atkT / 0.7))
              : 0;
        if (ud.animate) ud.animate(ud.joints, mobPose);
        ud.shake *= Math.exp(-dt * 8);
        enemy.mesh.position.x += (Math.random() - 0.5) * ud.shake;
        enemy.mesh.position.z += (Math.random() - 0.5) * ud.shake;
      }
    }

    if (enemy.type !== 'b') {
      const eliteScale = enemy.eliteScale || 1;
      const scale = ud.rootScale * eliteScale;
      if (enemy.type === 's') {
        enemy.mesh.scale.set(scale * (enemy.scaleXZ || 1), scale * (enemy.scaleY || 1), scale * (enemy.scaleXZ || 1));
      } else {
        enemy.mesh.scale.setScalar(scale);
      }

      if (enemy.eliteType && activeEliteMarkers < eliteMarkerSprites.length) {
        const marker = eliteMarkerSprites[activeEliteMarkers++];
        marker.visible = true;
        marker.material = ELITE_MARKER_MATERIALS[enemy.eliteType];
        marker.position.set(
          enemy.x,
          (typeof getEnemyVisualTopY === 'function' ? getEnemyVisualTopY(enemy) + 0.85 : enemy.y + baseStats.radius * 2 * eliteScale + 1.4),
          enemy.z
        );
        marker.material.rotation = time * 1.2;
        marker.scale.setScalar(2.15 + Math.sin(time * 6.5 + ei) * 0.32);
      }
    }
  }

  for (const bId of ['ash', 'ice', 'void']) {
    const im = swarmInstancedMeshByBiome[bId];
    im.count = swarmCounts[bId];
    if (im.count > 0) {
      im.instanceMatrix.needsUpdate = true;
      im.instanceColor.needsUpdate = true;
    }
  }

  for (let q = activeEliteMarkers; q < eliteMarkerSprites.length; q++) {
    eliteMarkerSprites[q].visible = false;
  }

  // Детализированные 3D-модели лута по мудборду 8:
  // Кристаллы опыта (октаэдр + кометный след при притяжении), Кристалл здоровья (пульсирует как сердце),
  // Золотая монета (октаэдр с быстрым вращением и вихрем)
  let xpPickupCount = 0;
  let healPickupCount = 0;
  let goldPickupCount = 0;
  for (let i = 0; i < state.pickups.length; i++) {
    const pk = state.pickups[i];
    const bobY = pk.y + Math.sin(time * 3.2 + pk.phase) * 0.14;
    _pickupDummyObj.position.set(pk.x, bobY, pk.z);

    if (pk.type === 0 && xpPickupCount < MAX_PICKUPS) {
      const size = pk.value >= 5 ? 1.42 : 0.88 + Math.min(0.42, pk.value * 0.08);
      if (pk.isMagnetized) {
        // При полёте к герою кристалл наклоняется вперёд и оставляет бирюзовый шлейф искр (кадр 2 мудборда 8)
        const toHeroYaw = Math.atan2(player.x - pk.x, player.z - pk.z);
        _pickupDummyObj.rotation.set(0.45, toHeroYaw, time * 8);
        if (Math.random() < 0.35) {
          spawnSparkBurst(pk.x, pk.y, pk.z, 1, 'xp');
        }
      } else {
        _pickupDummyObj.rotation.set(Math.sin(time * 2.2 + pk.phase) * 0.12, time * 2.2 + pk.phase, 0);
      }
      _pickupDummyObj.scale.setScalar(size);
      _pickupDummyObj.updateMatrix();
      pickupInstancedMesh.setMatrixAt(xpPickupCount, _pickupDummyObj.matrix);
      pickupInstancedMesh.setColorAt(xpPickupCount, PICKUP_COLORS[pk.value >= 5 ? 3 : 0]);
      xpPickupCount++;
    } else if (pk.type === 1 && healPickupCount < 120) {
      // Пульсация рубинового кристалла «как сердце» (кадр 4 мудборда 8)
      const heartBeat = Math.pow(Math.max(0, Math.sin(time * 5.5 + pk.phase)), 3);
      const pulse = 1.12 + heartBeat * 0.24;
      _pickupDummyObj.rotation.set(0, time * 1.4 + pk.phase, 0);
      _pickupDummyObj.scale.setScalar(pulse);
      _pickupDummyObj.updateMatrix();
      healPickupInstancedMesh.setMatrixAt(healPickupCount++, _pickupDummyObj.matrix);
    } else if (pk.type === 2 && goldPickupCount < 200) {
      // Быстрое вращение золотого октаэдра (кадр 6 мудборда 8)
      _pickupDummyObj.rotation.set(0.14 * Math.sin(time * 4 + pk.phase), time * 6.8 + pk.phase, 0);
      _pickupDummyObj.scale.setScalar(0.98);
      _pickupDummyObj.updateMatrix();
      goldPickupInstancedMesh.setMatrixAt(goldPickupCount++, _pickupDummyObj.matrix);
    }
  }
  pickupInstancedMesh.count = xpPickupCount;
  pickupInstancedMesh.instanceMatrix.needsUpdate = true;
  if (pickupInstancedMesh.instanceColor) {
    pickupInstancedMesh.instanceColor.needsUpdate = true;
  }
  healPickupInstancedMesh.count = healPickupCount;
  if (healPickupCount) healPickupInstancedMesh.instanceMatrix.needsUpdate = true;
  goldPickupInstancedMesh.count = goldPickupCount;
  if (goldPickupCount) goldPickupInstancedMesh.instanceMatrix.needsUpdate = true;

  for (let i = 0; i < chests.length; i++) {
    const chest = chests[i];
    if (!chest.isOpen) {
      chest.group.rotation.y = time * (chest.isGuildChest ? 0.85 : 0.65);
      chest.group.position.y =
        chest.y + (chest.isGuildChest ? 0.96 : 0.68) + Math.sin(time * 2.2 + i) * 0.08;
      if (chest.isGuildChest && chest.group.userData) {
        const cud = chest.group.userData;
        if (cud.guildRing) cud.guildRing.rotation.z = -time * 1.8;
        if (cud.guildCrest) {
          cud.guildCrest.rotation.y = time * 2.8;
          cud.guildCrest.position.y = 1.05 + Math.sin(time * 4.5 + i) * 0.1;
        }
      }
    }
  }

  // Снаряды игрока (Пылающий Метеор + Обсидиановая корка) и вражеские снаряды (Осколок/Веретено)
  let fireCount = 0;
  let enemyFireCount = 0;
  let bladeCount = 0;

  for (const proj of state.projectiles) {
    const flyYaw = Math.atan2(proj.vx || 0, proj.vz || 1);
    const spinRoll = time * 11 + proj.x * 1.7 + proj.z * 1.3;
    const pulseScale = 1 + Math.sin(time * 22 + proj.x) * 0.1;

    if (proj.isHostile) {
      if (enemyFireCount >= 100) continue;
      _projectileDummyObj.position.set(proj.x, proj.y, proj.z);
      _projectileDummyObj.rotation.set(0, flyYaw, spinRoll);
      _projectileDummyObj.scale.setScalar(pulseScale * (proj.ashWarning ? 1.6 : proj.voidSource ? 1.24 : proj.iceSource ? 1.18 : 1));
      _projectileDummyObj.updateMatrix();
      enemyProjectileInstancedMesh.setMatrixAt(enemyFireCount++, _projectileDummyObj.matrix);
    } else {
      if (fireCount >= 250) continue;
      _projectileDummyObj.position.set(proj.x, proj.y, proj.z);
      _projectileDummyObj.rotation.set(0, flyYaw, 0);
      _projectileDummyObj.scale.setScalar(pulseScale);
      _projectileDummyObj.updateMatrix();
      playerFireballInstancedMesh.setMatrixAt(fireCount, _projectileDummyObj.matrix);

      // Потрескавшаяся лавовая корка вращается вокруг своей оси и «дышит» в полёте (мудборд 1)
      const crustBreath = pulseScale * (1.03 + Math.cos(time * 18 + proj.z) * 0.05);
      _projectileDummyObj.rotation.set(spinRoll * 0.55, flyYaw + spinRoll * 0.7, -spinRoll * 0.45);
      _projectileDummyObj.scale.setScalar(crustBreath);
      _projectileDummyObj.updateMatrix();
      playerFireballCrustInstancedMesh.setMatrixAt(fireCount, _projectileDummyObj.matrix);
      fireCount++;
    }
  }

  // Цветовой резонанс ядра и шлейфа Орбитальных клинков с собранными стихиями
  const tags = state.tagCounts || {};
  if (tags.fire > 0) {
    orbitalBladeCoreMat.emissive.setHex(0xff6a15);
    orbitalBladeTrailMat.color.setHex(0xff8c28);
  } else if (tags.ice > 0) {
    orbitalBladeCoreMat.emissive.setHex(0x40d8ff);
    orbitalBladeTrailMat.color.setHex(0x88f2ff);
  } else if (tags.elec > 0) {
    orbitalBladeCoreMat.emissive.setHex(0xc858ff);
    orbitalBladeTrailMat.color.setHex(0xd888ff);
  } else {
    orbitalBladeCoreMat.emissive.setHex(0x45e8ff);
    orbitalBladeTrailMat.color.setHex(0x60f0ff);
  }

  for (let i = 0; i < (state.activeBladeCount || 0); i++) {
    const bladePos = state.bladePositions[i];
    if (bladeCount >= 50) break;
    const hoverWave = Math.sin(time * 7 + i * 1.4) * 0.08;
    _projectileDummyObj.position.set(bladePos[0], player.y + 1.0 + hoverWave, bladePos[1]);
    const angle = Math.atan2(bladePos[1] - player.z, bladePos[0] - player.x);
    const bankTilt = Math.PI / 2 + Math.sin(time * 9 + i) * 0.14;
    _projectileDummyObj.rotation.set(0, -angle, bankTilt);
    _projectileDummyObj.scale.setScalar(1.45);
    _projectileDummyObj.updateMatrix();
    orbitalBladeInstancedMesh.setMatrixAt(bladeCount, _projectileDummyObj.matrix);
    orbitalBladeCoreInstancedMesh.setMatrixAt(bladeCount, _projectileDummyObj.matrix);
    orbitalBladeTrailInstancedMesh.setMatrixAt(bladeCount, _projectileDummyObj.matrix);
    bladeCount++;
  }

  // Синхронизация «Магической нити» (r = 2.8 м) и сферической «Орбитальной защиты» (мудборд 1)
  if (typeof orbitalDefenseGroup !== 'undefined') {
    const bladeLv = (state.weaponLevels && state.weaponLevels.blade) | 0;
    orbitalDefenseGroup.visible = bladeCount > 0;
    if (bladeCount > 0) {
      orbitalDefenseGroup.position.set(player.x, player.y + 1.0, player.z);
      orbitalThreadMat.color.copy(orbitalBladeTrailMat.color);
      orbitalThreadMat.opacity = 0.34 + 0.12 * Math.sin(time * 6);
      primaryOrbitThreadRing.rotation.z = state.bladeOrbitAngle || 0;
      secondaryOrbitThreadRing.material.color.copy(orbitalBladeTrailMat.color);

      // Сферические вихревые дуги «Орбитальной защиты» усиливаются с ростом уровня клинков
      const cageOpacity = bladeLv >= 3 ? Math.min(0.42, (bladeLv - 2) * 0.07) : 0;
      for (let c = 0; c < orbitalCageRings.length; c++) {
        const cRing = orbitalCageRings[c];
        cRing.visible = cageOpacity > 0.01 && c < bladeLv - 1;
        if (cRing.visible) {
          cRing.material.color.copy(orbitalBladeTrailMat.color);
          cRing.material.opacity = cageOpacity * (0.75 + 0.25 * Math.sin(time * 8 + c));
          cRing.rotation.x += dt * (2.2 + c * 0.5) * (c % 2 ? 1 : -1);
          cRing.rotation.y += dt * (3.1 - c * 0.4);
        }
      }
    }
  }

  playerFireballInstancedMesh.count = fireCount;
  playerFireballCrustInstancedMesh.count = fireCount;
  enemyProjectileInstancedMesh.count = enemyFireCount;
  orbitalBladeInstancedMesh.count = bladeCount;
  orbitalBladeCoreInstancedMesh.count = bladeCount;
  orbitalBladeTrailInstancedMesh.count = bladeCount;

  if (fireCount) {
    playerFireballInstancedMesh.instanceMatrix.needsUpdate = true;
    playerFireballCrustInstancedMesh.instanceMatrix.needsUpdate = true;
  }
  if (enemyFireCount) enemyProjectileInstancedMesh.instanceMatrix.needsUpdate = true;
  if (bladeCount) {
    orbitalBladeInstancedMesh.instanceMatrix.needsUpdate = true;
    orbitalBladeCoreInstancedMesh.instanceMatrix.needsUpdate = true;
    orbitalBladeTrailInstancedMesh.instanceMatrix.needsUpdate = true;
  }

  // Анимация 3D Ударных волн (с короной зубцов и двойным тором)
  for (const ringMesh of waveEffectRings) {
    if (ringMesh.visible) {
      ringMesh.lifeLeft -= dt;
      const maxL = ringMesh.maxLife || 0.36;
      const progress = Math.min(1, Math.max(0, 1 - ringMesh.lifeLeft / maxL));
      const rTarget = ringMesh.targetRadius || 3;
      const curRadius = rTarget * (0.38 + easeOutCubic(progress) * 0.68);
      const curHeight = Math.max(0.5, rTarget * 0.28 * Math.sin(progress * Math.PI));
      ringMesh.scale.set(curRadius, curHeight, curRadius);
      ringMesh.rotation.y += dt * 2.6;
      ringMesh.material.opacity = Math.max(0, (1 - progress) * 0.88);
      if (ringMesh.lifeLeft <= 0) ringMesh.visible = false;
    }
  }

  const activeTowerId = state.towerId || 'ash';
  dustParticles.rotation.y += dt * (activeTowerId === 'ice' ? 0.24 : activeTowerId === 'void' ? 0.03 : 0.06);
  const dustPosArr = dustParticles.geometry.attributes.position.array;
  for (let i = 0; i < DUST_PARTICLE_COUNT * 3; i += 3) {
    if (activeTowerId === 'ice') {
      dustPosArr[i + 1] += dt * 0.85;
    } else if (activeTowerId === 'void') {
      dustPosArr[i + 1] += Math.sin(time * 1.5 + i * 0.37) * dt * 0.28;
    } else {
      dustPosArr[i + 1] += dt * 0.55;
    }
    if (dustPosArr[i + 1] > 180) dustPosArr[i + 1] = 0;
    if (dustPosArr[i + 1] < 0) dustPosArr[i + 1] = 180;
  }
  dustParticles.geometry.attributes.position.needsUpdate = true;

  const sparkPosAttr = sparkGeo.attributes.position;
  const sparkColAttr = sparkGeo.attributes.color;
  let anySparkActive = false;
  for (let i = 0; i < SPARK_PARTICLE_COUNT; i++) {
    const sp = sparkData[i];
    if (!sp.active) continue;
    anySparkActive = true;
    sp.life += dt;
    if (sp.life >= sp.max) {
      sp.active = false;
      sparkPosAttr.array[i * 3 + 1] = -100;
      continue;
    }
    sp.velocity.y -= 1.4 * dt;
    sparkPosAttr.array[i * 3] += sp.velocity.x * dt;
    sparkPosAttr.array[i * 3 + 1] += sp.velocity.y * dt;
    sparkPosAttr.array[i * 3 + 2] += sp.velocity.z * dt;
    const fade = 1 - sp.life / sp.max;
    sparkColAttr.array[i * 3] = sp.color.r * fade;
    sparkColAttr.array[i * 3 + 1] = sp.color.g * fade;
    sparkColAttr.array[i * 3 + 2] = sp.color.b * fade;
  }
  if (anySparkActive) {
    sparkPosAttr.needsUpdate = sparkColAttr.needsUpdate = true;
  }

  const smokePosAttr = smokeGeo.attributes.position;
  const smokeColAttr = smokeGeo.attributes.color;
  let anySmokeActive = false;
  for (let i = 0; i < SMOKE_PARTICLE_COUNT; i++) {
    const sm = smokeData[i];
    if (!sm.active) continue;
    anySmokeActive = true;
    sm.life += dt;
    if (sm.life >= sm.max) {
      sm.active = false;
      smokePosAttr.array[i * 3 + 1] = -100;
      continue;
    }
    smokePosAttr.array[i * 3] += sm.velocity.x * dt;
    smokePosAttr.array[i * 3 + 1] += sm.velocity.y * dt;
    smokePosAttr.array[i * 3 + 2] += sm.velocity.z * dt;
    const ratio = sm.life / sm.max;
    smokeColAttr.array[i * 3] = smokeStartColor.r + (smokeEndColor.r - smokeStartColor.r) * ratio;
    smokeColAttr.array[i * 3 + 1] =
      smokeStartColor.g + (smokeEndColor.g - smokeStartColor.g) * ratio;
    smokeColAttr.array[i * 3 + 2] =
      smokeStartColor.b + (smokeEndColor.b - smokeStartColor.b) * ratio;
  }
  if (anySmokeActive) {
    smokePosAttr.needsUpdate = smokeColAttr.needsUpdate = true;
  }

  for (const ring of fireLandingRings) {
    if (!ring.visible) continue;
    ring.userData.life += dt / 0.45;
    if (ring.userData.life >= 1) {
      ring.visible = false;
      continue;
    }
    const rScale = 1 + ring.userData.life * 2.4;
    ring.scale.set(rScale, 1 + (1 - ring.userData.life) * 0.8, rScale);
    ring.material.opacity = Math.max(0, (1 - ring.userData.life) * 0.72);
  }

  for (const ring of voidLandingRings) {
    if (!ring.visible) continue;
    ring.userData.life += dt / 0.45;
    if (ring.userData.life >= 1) {
      ring.visible = false;
      continue;
    }
    const rScale = 1 + ring.userData.life * 2.4;
    ring.scale.set(rScale, 1 + (1 - ring.userData.life) * 0.8, rScale);
    ring.material.opacity = Math.max(0, (1 - ring.userData.life) * 0.72);
  }

  updateGlobalBolts(dt);
  syncBossVisualEffects(dt);

  // Полоса здоровья босса с индивидуальными статусами для всех 9 боссов
  const activeBoss = state.enemies.find((e) => e.type === 'b');
  if (activeBoss) {
    const currentHp = Math.max(0, activeBoss.hp);
    const widthPercent = Math.max(0, (currentHp / activeBoss.maxHp) * 100).toFixed(1) + '%';
    const hpText = Math.ceil(currentHp) + ' / ' + activeBoss.maxHp;

    if (widthPercent !== lastBossWidthText) {
      lastBossWidthText = widthPercent;
      DOM_CACHE.bossBarFill.style.width = widthPercent;
    }
    if (hpText !== lastBossHpText) {
      lastBossHpText = hpText;
      DOM_CACHE.bossHpText.textContent = hpText;
    }

    const ash = activeTowerId === 'ash';
    const statusSuffix = activeBoss.phase === 2 ? ' · II' : ' · I';
    let coopDebuffSuffix = '';
    if (
      activeBoss.bkind === 'womb' &&
      activeBoss.shield &&
      (activeBoss.occupiedSummonRings || 0) > 0
    ) {
      coopDebuffSuffix += ` · 🔓 ВЗЛОМ РУН (${activeBoss.occupiedSummonRings}/${activeBoss.requiredSummonRings || 2}) ×${(activeBoss.shieldDecayMultiplier || 1).toFixed(1)}`;
    }
    if (activeBoss.targetPlayer && (state.playerCount || 1) >= 2) {
      coopDebuffSuffix += ` · 👁 Агро: ${activeBoss.targetPlayer.shortName || 'Игрок 1'}`;
    }
    if ((activeBoss.hunterMarkTimer || 0) > 0) coopDebuffSuffix += ' · 🎯 МЕТКА +25%';
    if ((activeBoss.armorBreakTimer || 0) > 0) coopDebuffSuffix += ' · ⚡ СВЕРХПРОВОД. −30% ЗАЩ.';
    if ((activeBoss.blindTimer || 0) > 0) coopDebuffSuffix += ' · 💨 ОСЛЕПЛЁН';
    let hint = ash ? ashBossHint(activeBoss) : activeTowerId === 'ice' ? iceBossHint(activeBoss) : voidBossHint(activeBoss);
    if (ash && activeBoss.bossState === 'coreOverload') {
      hint += ` · ${activeBoss.ventOverloadHits || 0}/${Math.max(4, (state.playerCount || 2) * 3)}`;
    }
    const hintNode = getById('bossHint');
    if (hintNode.dataset.tower !== activeTowerId) hintNode.dataset.tower = activeTowerId;
    if (hintNode.textContent !== hint) hintNode.textContent = hint;
    const fullBossTitle = activeBoss.bossName + statusSuffix + coopDebuffSuffix;
    if (fullBossTitle !== lastBossNameText) {
      lastBossNameText = fullBossTitle;
      getById('bossName').textContent = fullBossTitle;
    }
    if (!lastBossShownState) {
      lastBossShownState = 1;
      DOM_CACHE.bossHpContainer.classList.add('visible');
    }
  } else if (lastBossShownState) {
    lastBossShownState = 0;
    lastBossWidthText = '';
    lastBossHpText = '';
    lastBossNameText = '';
    DOM_CACHE.bossHpContainer.classList.remove('visible');
  }

  const teamXpReq =
    typeof getTeamXpRequired === 'function'
      ? getTeamXpRequired(state.level, state.playerCount)
      : Math.round((6 + 5 * state.level) * (1 + 0.35 * Math.max(0, (state.playerCount || 1) - 1)));

  if (state.frameCount++ % 6 === 0) {
    DOM_CACHE.healthBar.style.width = Math.max(0, (player.hp / state.maxHp) * 100) + '%';
    DOM_CACHE.xpBar.style.width = Math.min(100, (state.xp / Math.max(1, teamXpReq)) * 100) + '%';

    const equippedWeaponList = Object.entries(state.weaponLevels)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => WEAPONS[k].name + ' ' + v);
    const maxSlots = typeof MAX_WEAPON_SLOTS !== 'undefined' ? MAX_WEAPON_SLOTS : 2;
    const weaponSlotsLabel = `Оружие (${equippedWeaponList.length}/${maxSlots}): ${equippedWeaponList.join(' + ') || 'нет'}`;
    const itemsAndTomesList = [
      ...Object.entries(state.itemsOwned).map(([k, v]) => (ITEMS[k].isTradeoff ? '⚠ ' : '') + ITEMS[k].name + ' ×' + v),
      ...Object.entries(state.tomeLevels || {})
        .filter(([, v]) => v > 0)
        .map(([k, v]) => TOMES[k].name + ' ×' + v)
    ].join(', ');
    const inventorySummary = weaponSlotsLabel + (itemsAndTomesList ? ' · ' + itemsAndTomesList : '');

    const actLabel = state.isThreeActRun && typeof getFloorActNumber === 'function'
      ? 'Акт ' + getFloorActNumber(state.maxFloorReached) + ' · '
      : '';

    let questHtml = '';
    if (state.floorQuest && state.floorQuest.floor === state.maxFloorReached) {
      const fq = state.floorQuest;
      if (fq.type === 'courtyard') {
        const goal = fq.completed
          ? 'Цитадель открыта — поднимитесь по пандусу'
          : fq.phase === 'approach'
            ? fq.nearForge
              ? '[F] Запустить горн'
              : `Горн на внутренней площади · ${Math.ceil(hypot2D(player.x - COURTYARD.forge.x, player.z - COURTYARD.forge.z))} м`
            : `${fq.holding ? 'Оборона внутренней площади' : 'Вернитесь на площадь — нагрев остановлен'} · ${Math.ceil(COURTYARD.defenseSeconds - fq.defended)} с`;
        const cache = fq.cache.isOpen ? 'реликвия забрана' :
          state.lavaY >= fq.cache.y ? 'сундук затоплен' : 'сундук в восточных казармах';
        questHtml = `<br><b style="color:#ffbc7a">${COURTYARD.name} · ${goal}</b><br>Боковая цель: ${cache}`;
      } else if (fq.completed) {
        questHtml = `<br><span style="color:#48ff98">🔓 Малая печать снята — лестница открыта</span>`;
      } else {
        const pct = Math.min(99, Math.round((fq.progress || 0) * 100));
        if (fq.type === 'rune_circles') {
          const capCnt = fq.circles.filter((c) => c.captured).length;
          questHtml = `<br><b style="color:#ffd048">🔒 Печать · Рунные круги: ${capCnt}/${fq.circles.length} (${pct}%)</b>`;
        } else if (fq.type === 'seal_guardians') {
          questHtml = `<br><b style="color:#ffd048">🔒 Печать · Хранители: ${fq.guardiansKilled}/${fq.guardiansTotal} (${pct}%)</b>`;
        } else if (fq.type === 'forge_core') {
          const carrierLabel =
            fq.core && fq.core.carrier === 'player'
              ? 'Вы несёте [F — пас]'
              : fq.core && fq.core.carrier
                ? 'Несёт союзник'
                : 'Подберите ядро';
          questHtml = `<br><b style="color:#ffd048">🔒 Печать · Ядро горна: ${pct}% (${carrierLabel})</b>`;
        }
      }
    }

    const course = fortressCourseByFloor[state.maxFloorReached];
    const stageLabel = course ? ` · ${FORTRESS_FLOOR_TYPES[course.type].name}` : '';
    const ascent = course && !bossGateBlockIndices[state.maxFloorReached]?.length
      ? stairPositionsByFloor[state.maxFloorReached]?.[0] : null;
    const ascentHint = ascent
      ? `<br><span style="color:#48ff98">До пандуса на следующий этаж · ${Math.ceil(hypot2D(player.x - ascent[0], player.z - ascent[1]))} м</span>`
      : '';
    const hordeEta = state.maxFloorReached === 0
      ? (!state.floorQuest?.completed ? state.floorQuest?.hordeEta : null)
      : state.fortressPressure?.floor === state.maxFloorReached ? state.fortressPressure.hordeEta : null;
    const hordeWarning = hordeEta > 0 ? `<br><b style="color:#ff9871">Орда через ${hordeEta} с</b>` : '';
    let eventHtml = '';
    if (state.activeEvent) {
      const ev = state.activeEvent;
      const evCfg = FLOOR_EVENTS[ev.key] || { name: ev.key };
      const secs = Math.max(0, ev.timeLeft | 0);
      if (ev.key === 'chain') {
        eventHtml = state.isTetherChainActive
          ? `<br><b style="color:#45fff0">⛓ Связующая цепь (${secs} с): АКТИВНА (+35% урона &lt;10 м)</b>`
          : `<br><b style="color:#ff5868">⛓ Связующая цепь (${secs} с): РАЗРЫВ (&gt;10 м)</b>`;
      } else if (ev.key === 'polar') {
        eventHtml = state.isPolarResonanceActive
          ? `<br><b style="color:#ff78f0">🧭 Полярный резонанс (${secs} с): АКТИВЕН (+40% урона)</b>`
          : `<br><b style="color:#ffd878">🧭 Полярный резонанс (${secs} с): займите края арены</b>`;
      } else if (ev.key === 'hunt') {
        eventHtml = `<br><b style="color:#ffb848">🎯 Охота элит (${secs} с): ${ev.huntKilled || 0}/${ev.huntTotal || 2}</b>`;
      } else {
        eventHtml = `<br>Событие: ${evCfg.shortName || evCfg.name} · ${secs} с`;
      }
    }

    let emberHtml = '';
    if (state.playerEmber) {
      if (state.playerEmber.active) {
        emberHtml += `<br><b style="color:#ff6a18">🕯 УГАСАЮЩИЙ УГОЛЬ: раздувание ${state.playerEmber.progress.toFixed(1)}/3.0 с</b>`;
      } else if (state.playerEmber.lostInLava) {
        emberHtml += `<br><b style="color:#ff4040">🌋 УГОЛЬ ПОД ЛАВОЙ: возрождение после победы над боссом</b>`;
      }
    }
    if (state.coopPeers && state.coopPeers.length) {
      for (let pi = 0; pi < state.coopPeers.length; pi++) {
        const peer = state.coopPeers[pi];
        if (peer.ember && peer.ember.active) {
          emberHtml += `<br><b style="color:#48ffe8">🕯 Уголь (${peer.name}): ${peer.ember.progress.toFixed(1)}/3.0 с (в круг!)</b>`;
        } else if (peer.ember && peer.ember.lostInLava) {
          emberHtml += `<br><span style="color:#ff8868">🌋 ${peer.name}: ждёт победы над боссом</span>`;
        }
      }
    }

    const runeAltar = state.nearFortressRune;
    const nearbyRune = runeAltar?.rune;
    const activeRune = state.fortressRune;
    const runeHtml = (nearbyRune
      ? `<br><b style="color:#d9aeff">${hypot2D(player.x - runeAltar.x, player.z - runeAltar.z) < FORTRESS_RUNE_REACH ? '[F]' : 'Подойдите:'} ${nearbyRune.icon} ${nearbyRune.name} · ${nearbyRune.description} · ${FORTRESS_RUNE_DURATION} с${activeRune ? ' (заменит текущую руну)' : ''}</b>`
      : '') + (activeRune
      ? `<br><b style="color:#d9aeff">${activeRune.icon} ${activeRune.name} · ${Math.ceil(state.fortressRuneUntil - time)} с: ${activeRune.description}</b>`
      : '');

    const arenaSize = course ? formatFortressArenaSize(course) : `${GRID_DIM}×${GRID_DIM}`;
    DOM_CACHE.statsText.innerHTML =
      `${HEROES[state.heroId].name} (${state.playerCount || 1} игр.${outsideKeep ? '' : ` · ${arenaSize}`})<br>` +
      `${actLabel}Этаж ${state.maxFloorReached + 1}/${GRID_FLOORS}${stageLabel} · ур. отряда ${state.level} (${Math.floor(state.xp)}/${teamXpReq} XP) · ${formatTime(state.elapsedTime | 0)}<br>` +
      `До ${state.towerConfig.hazardGenitive}: ${Math.max(0, player.y - state.lavaY).toFixed(1)} м${state.isLavaPausedByForgeHall ? ' <b style="color:#48ffe8">(ПАУЗА)</b>' : ''} · 🪙 личное золото: <b>${state.gold | 0}</b> <small style="opacity:.8">[G — скинуть]</small><br>` +
      `Рывок (Shift): ${state.slideCooldown > 0 ? state.slideCooldown.toFixed(1) + ' с' : 'готов'}` +
      `${questHtml}${ascentHint}${hordeWarning}${runeHtml}` +
      `${state.isOnBalcony ? '<br><b style="color:#ffd858">🎯 Верхний стрелок · Балкон (+6 м): дальность +50%, урон +20%' + (state.itemsOwned.comp ? ' + крит Компаса ×' + (1 + 0.35 * state.itemsOwned.comp).toFixed(2) : '') + '</b>' : ''}` +
      `${state.isLowerGuardianActive ? '<br><b style="color:#ff8838">🌋 Нижний страж (у лавы): урон +45%, подъём лавы замедлен для отряда!</b>' : ''}` +
      `${(state.isWandererAuraActive || state.isPilgrimAuraActive || state.isBlacksmithAuraActive) ? '<br><span style="color:#78f8ff">🌟 Кооп-ауры (12 м): ' + [state.isWandererAuraActive ? 'Странник (+15% скор./атака)' : '', state.isPilgrimAuraActive ? 'Пилигрим (−30% КД рывка)' : '', state.isBlacksmithAuraActive ? 'Кузнец (сундуки −30%, кин. +15%)' : ''].filter(Boolean).join(' · ') + '</span>' : ''}` +
      `${state.reactionCounts && (state.reactionCounts.steam + state.reactionCounts.superconduct + state.reactionCounts.slag + state.reactionCounts.collapse > 0) ? '<br><span style="color:#d8b8ff">⚗ Реакции: Пар ×' + state.reactionCounts.steam + ' · Сверхпровод. ×' + state.reactionCounts.superconduct + ' · Шлак ×' + state.reactionCounts.slag + ' · Коллапс ×' + state.reactionCounts.collapse + '</span>' : ''}` +
      `${state.isLavaPausedByForgeHall ? '<br><b style="color:#48ffe8">⚒ Зал Кузницы · На плите: ' + (state.forgeHallReadyCount || 0) + '/' + (state.playerCount || 1) + '</b>' : ''}` +
      `${state.chosenRoute ? '<br>Сектор: ' + (state.chosenRoute === 1 ? '🌿 тихий (хил ×2.4)' : '🔥 опасный (золото ×2)') : ''}` +
      `${eventHtml}` +
      `${emberHtml}` +
      `${state.mutatorName ? '<br>' + state.mutatorName : ''}` +
      `<br>${inventorySummary}`;

    if (typeof updateCoopPartyWidgets === 'function') {
      updateCoopPartyWidgets();
    }
  }

  if (typeof updateOffscreenArrowsAndPingMarkers === 'function') {
    updateOffscreenArrowsAndPingMarkers();
  }
  if (typeof updateVfxStatusBanner === 'function') {
    updateVfxStatusBanner();
  }
  renderSceneWithPostProcessing();
}

/**
 * Обновляет компактные виджеты союзников в левом HUD:
 * HP, общий уровень, личное золото, иконки оружия с уровнями и активные тома.
 */
function updateCoopPartyWidgets() {
  const container = DOM_CACHE.coopPartyHud || getById('coopPartyHud');
  if (!container) return;
  if (!state || !state.coopPeers || state.coopPeers.length === 0) {
    if (container._lastHtml !== '') {
      container._lastHtml = '';
      container.innerHTML = '';
    }
    return;
  }

  const cardsHtml = state.coopPeers
    .map((peer) => {
      const isEmber = !!(peer.ember && peer.ember.active);
      const isLost = !!(peer.ember && peer.ember.lostInLava);
      const hpPct = isEmber || isLost ? 0 : Math.max(0, Math.min(100, Math.round((peer.hp / Math.max(1, peer.maxHp)) * 100)));
      const colorCss = peer.colorCss || '#38f2dc';
      const peerLv = peer.level || state.level || 1;
      const peerGold = peer.gold | 0;

      const wepList = (peer.weapons && peer.weapons.length ? peer.weapons : ['spear', 'chain'])
        .map((wk) => {
          const wCfg = WEAPONS[wk];
          if (!wCfg) return '';
          const wLv = (peer.weaponLevels && peer.weaponLevels[wk]) || 1;
          return `<span class="ally-wep-pill">${wCfg.icon || '⚔️'} ${wCfg.shortName || wCfg.name} ${wLv}</span>`;
        })
        .join('');

      const tomeBadges = Object.entries(peer.tomeLevels || {})
        .filter(([, cnt]) => cnt > 0)
        .map(([tk, cnt]) => `${(TOMES[tk] && TOMES[tk].icon) || '📘'}×${cnt}`)
        .join(' ');

      const statusBadge = isEmber
        ? `<span style="color:#ff6a18;font-weight:700">🕯 УГОЛЬ ${(peer.ember.progress || 0).toFixed(1)}/3с</span>`
        : isLost
          ? `<span style="color:#ff4848">🌋 ЖДЁТ БОССА</span>`
          : `${Math.ceil(peer.hp)}/${peer.maxHp} HP`;

      return (
        `<div class="ally-card${isEmber ? ' in-ember' : ''}" style="border-left-color:${colorCss}">` +
        `<div class="ally-header">` +
        `<span><i class="ally-name-dot" style="background:${colorCss}"></i>${peer.shortName || peer.name} <small style="opacity:.78">· Ур.${peerLv}</small></span>` +
        `<span class="ally-meta-right">🪙${peerGold} · ${statusBadge}</span>` +
        `</div>` +
        `<div class="ally-hp-track"><div class="ally-hp-fill" style="width:${hpPct}%;background:${colorCss}"></div></div>` +
        `<div class="ally-loadout-row">` +
        `<div class="ally-weapons">${wepList}</div>` +
        `<div class="ally-tomes">${tomeBadges || ''}</div>` +
        `</div>` +
        `</div>`
      );
    })
    .join('');

  if (container._lastHtml !== cardsHtml) {
    container._lastHtml = cardsHtml;
    container.innerHTML = cardsHtml;
  }
}

/**
 * Проецирует 3D-позиции союзников и 3D-пингов на экран:
 * - рисует стрелки-указатели к соратникам за пределами камеры (#offscreenIndicators)
 * - рисует плавающие маркеры 3D-пингов (#pingOverlayContainer)
 */
function updateOffscreenArrowsAndPingMarkers() {
  const arrowsEl = DOM_CACHE.offscreenIndicators || getById('offscreenIndicators');
  const pingsEl = DOM_CACHE.pingOverlayContainer || getById('pingOverlayContainer');
  if (!state || state.isGameOver) return;

  const vw = window.innerWidth || 1024;
  const vh = window.innerHeight || 768;
  const halfW = vw * 0.5;
  const halfH = vh * 0.5;
  const player = state.player;

  // 1. Экранные стрелки-указатели к союзникам за пределами камеры
  if (arrowsEl) {
    if (!state.coopPeers || state.coopPeers.length === 0) {
      if (arrowsEl.innerHTML !== '') arrowsEl.innerHTML = '';
    } else {
      let arrowsHtml = '';
      for (let i = 0; i < state.coopPeers.length; i++) {
        const peer = state.coopPeers[i];
        const px = peer.ember && peer.ember.active ? peer.ember.x : peer.x;
        const py = peer.ember && peer.ember.active ? peer.ember.y : peer.y;
        const pz = peer.ember && peer.ember.active ? peer.ember.z : peer.z;

        _tempVec3.set(px, py + 1.2, pz).project(camera);
        const isBehind = _tempVec3.z > 1;
        let ndcX = _tempVec3.x;
        let ndcY = _tempVec3.y;
        if (isBehind) {
          ndcX = -ndcX;
          ndcY = -ndcY;
        }

        const isOffscreen = isBehind || Math.abs(ndcX) > 0.88 || Math.abs(ndcY) > 0.84;
        const isEmber = !!(peer.ember && peer.ember.active);
        // Показываем стрелку, если союзник за пределами экрана ИЛИ если он упал в «Угасающий уголь»!
        if (!isOffscreen && !isEmber) continue;

        const angle = Math.atan2(-ndcY, ndcX);
        const radiusX = halfW - 68;
        const radiusY = halfH - 58;
        const clampedX = isOffscreen
          ? halfW + Math.cos(angle) * radiusX
          : Math.max(70, Math.min(vw - 70, (ndcX * 0.5 + 0.5) * vw));
        const clampedY = isOffscreen
          ? halfH + Math.sin(angle) * radiusY
          : Math.max(60, Math.min(vh - 60, (-ndcY * 0.5 + 0.5) * vh - 28));

        const distMeters = Math.round(
          Math.sqrt((px - player.x) ** 2 + (py - player.y) ** 2 + (pz - player.z) ** 2)
        );
        const dy = py - player.y;
        const vertBadge = dy > 3.5 ? '▲+' + Math.round(dy) + 'м' : dy < -3.5 ? '▼' + Math.round(dy) + 'м' : '';
        const deg = Math.round((angle * 180) / Math.PI);
        const colorCss = isEmber ? '#ff5828' : peer.colorCss || '#38f2dc';
        const emberAlert = isEmber ? ' · 🕯 РАЗДУТЬ!' : '';

        arrowsHtml +=
          `<div class="ally-arrow-indicator" style="left:${clampedX.toFixed(0)}px;top:${clampedY.toFixed(0)}px;border-color:${colorCss}">` +
          `<span class="ally-arrow-chevron" style="color:${colorCss};transform:rotate(${deg}deg)">➤</span>` +
          `<span>${peer.shortName || 'Союзник'} · ${distMeters}м ${vertBadge}${emberAlert}</span>` +
          `</div>`;
      }
      if (arrowsEl._lastHtml !== arrowsHtml) {
        arrowsEl._lastHtml = arrowsHtml;
        arrowsEl.innerHTML = arrowsHtml;
      }
    }
  }

  // 2. Экранные маркеры активных 3D-пингов
  if (pingsEl) {
    if (!state.activePings || state.activePings.length === 0) {
      if (pingsEl._lastHtml !== '') {
        pingsEl._lastHtml = '';
        pingsEl.innerHTML = '';
      }
    } else {
      let pingsHtml = '';
      for (let i = 0; i < state.activePings.length; i++) {
        const pg = state.activePings[i];
        _tempVec3.set(pg.x, pg.y + 2.8, pg.z).project(camera);
        const isBehind = _tempVec3.z > 1;
        let ndcX = _tempVec3.x;
        let ndcY = _tempVec3.y;
        if (isBehind) {
          ndcX = -ndcX;
          ndcY = -ndcY;
        }

        let screenX = (ndcX * 0.5 + 0.5) * vw;
        let screenY = (-ndcY * 0.5 + 0.5) * vh;
        if (isBehind || Math.abs(ndcX) > 0.9 || Math.abs(ndcY) > 0.85) {
          const ang = Math.atan2(-ndcY, ndcX);
          screenX = halfW + Math.cos(ang) * (halfW - 76);
          screenY = halfH + Math.sin(ang) * (halfH - 64);
        } else {
          screenX = Math.max(76, Math.min(vw - 76, screenX));
          screenY = Math.max(64, Math.min(vh - 64, screenY));
        }

        const dist = Math.round(
          Math.sqrt((pg.x - player.x) ** 2 + (pg.y - player.y) ** 2 + (pg.z - player.z) ** 2)
        );
        pingsHtml +=
          `<div class="ping-screen-marker" style="left:${screenX.toFixed(0)}px;top:${screenY.toFixed(0)}px;border-color:${pg.colorCss || '#ffd048'}">` +
          `<div class="ping-screen-title" style="color:${pg.colorCss || '#ffd048'}">${pg.icon} ${pg.label}</div>` +
          `<div class="ping-screen-sub">${pg.subLabel ? pg.subLabel + ' · ' : ''}${dist} м · ${Math.ceil(pg.life)}с</div>` +
          `</div>`;
      }
      if (pingsEl._lastHtml !== pingsHtml) {
        pingsEl._lastHtml = pingsHtml;
        pingsEl.innerHTML = pingsHtml;
      }
    }
  }
}

/**
 * Обновляет информационную панель параметров VFX и статуса Бури текущей башни.
 */
function updateVfxStatusBanner() {
  const bannerEl = getById('vfxBanner');
  if (!bannerEl) return;

  const towerId = (state && state.towerId) || selectedTowerId || 'ash';
  const stormActive =
    state && !state.isGameOver && state.towerStorm
      ? state.towerStorm.active || state.towerStorm.blend > 0.08
      : !!window.menuStormPreviewActive;
  const stormBlend = activeVFXState.stormFactor || 0;
  const stormLeft =
    state && !state.isGameOver && state.towerStorm && state.towerStorm.active
      ? Math.ceil(state.towerStorm.timer) + ' с'
      : window.menuStormPreviewActive
        ? 'ТЕСТ'
        : '';

  bannerEl.classList.toggle('storm-active', stormBlend > 0.15);

  let titleHtml = '';
  let paramsHtml = '';

  if (towerId === 'ash') {
    titleHtml = stormActive
      ? `<span class="vfx-storm-badge">🔥 ПЕПЕЛЬНАЯ БУРЯ ${stormLeft ? '· ' + stormLeft : ''}</span>`
      : `<span class="vfx-normal-badge">🔥 Пепельная башня · Норма</span>`;
    paramsHtml =
      `Bloom: <b>${activeVFXState.bloomStrength.toFixed(2)}</b> · ` +
      `Порог: <b>${activeVFXState.bloomThreshold.toFixed(2)}</b> · ` +
      `Искажение: <b>${activeVFXState.heatDistortion.toFixed(3)}</b> · ` +
      `Магма: <b>${activeVFXState.lavaSpeed.toFixed(2)}</b> · ` +
      `Туман: <b>${activeVFXState.fogDensityParam.toFixed(3)}</b>`;
  } else if (towerId === 'ice') {
    titleHtml = stormActive
      ? `<span class="vfx-storm-badge ice">❄ ЛЕДЯНОЙ БУРАН ${stormLeft ? '· ' + stormLeft : ''}</span>`
      : `<span class="vfx-normal-badge ice">❄ Ледяная башня · Норма</span>`;
    paramsHtml =
      `Bloom: <b>${activeVFXState.bloomStrength.toFixed(2)}</b> · ` +
      `Трещины: <b>${activeVFXState.crackEmissive.toFixed(2)}</b> · ` +
      `Взвесь: <b>${activeVFXState.fogDensityParam.toFixed(3)}</b> · ` +
      `Метель: <b>${activeVFXState.blizzardSpeed.toFixed(2)}</b>`;
  } else {
    titleHtml = stormActive
      ? `<span class="vfx-storm-badge void">🌀 ШТОРМ ПУСТОТЫ ${stormLeft ? '· ' + stormLeft : ''}</span>`
      : `<span class="vfx-normal-badge void">🌀 Башня Пустоты · Норма</span>`;
    paramsHtml =
      `Руны: <b>${activeVFXState.bloomStrength.toFixed(2)}</b> · ` +
      `Искажение: <b>${activeVFXState.rgbShift.toFixed(4)}</b> · ` +
      `Аномалия грав.: <b>${activeVFXState.gravityAnomaly.toFixed(2)}</b> · ` +
      `Растворение: <b>${activeVFXState.dissolveThreshold.toFixed(2)}</b>`;
  }

  const nextHtml = `${titleHtml}<div class="vfx-params-line">${paramsHtml}</div>`;
  if (bannerEl._lastHtml !== nextHtml) {
    bannerEl._lastHtml = nextHtml;
    bannerEl.innerHTML = nextHtml;
  }

  const stormBtn = getById('stormToggleBtn');
  if (stormBtn) {
    stormBtn.textContent = stormActive ? '🌪 Буря: ВКЛ (B)' : '🌪 Буря: Авто / B';
    stormBtn.classList.toggle('active-storm', !!stormActive);
  }
}
