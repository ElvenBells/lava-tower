const ICE_MOBS = { s: ICE_MOTE, r: ICE_ACOLYTE, l: ICE_RAY, t: ICE_TUSK };

function iceMobGround(enemy, groundY, dt) {
  if (enemy.y < groundY) enemy.y = Math.min(groundY, enemy.y + dt * 10);
  else if (enemy.y > groundY) enemy.y = Math.max(groundY, enemy.y - dt * 13);
}

function iceMobHit(enemy, unit, damage, slowDuration = 0) {
  const hp = unit.hp;
  damagePlayerUnit(unit, damage * (enemy.damageMultiplier || 1) * (enemy.blindTimer > 0 ? 0.5 : 1), {
    applyChill: slowDuration > 0,
    chillDuration: slowDuration
  });
  return unit.hp < hp;
}

function iceMobPulse(enemy, x, y, z, radius, damage, {
  slow = 0, shove = 0, slick = 0, vertical = 2.1
} = {}) {
  for (const unit of getLivingPlayers()) {
    const dx = unit.x - x, dz = unit.z - z;
    const d = Math.hypot(dx, dz);
    if (!isPlayerUnitAlive(unit) || d > radius || Math.abs(unit.y + 0.5 - y) > vertical ||
        isArenaBarrierAt(x + dx * 0.5, unit.y, z + dz * 0.5)) continue;
    if (damage && !iceMobHit(enemy, unit, damage, slow)) continue;
    if (slow) {
      unit.iceSlowTimer = Math.max(unit.iceSlowTimer || 0, slow);
      if (unit === state.player) state.chillTimer = Math.max(state.chillTimer || 0, slow);
    }
    if (slick) unit.iceSlickTimer = Math.max(unit.iceSlickTimer || 0, slick);
    if (shove && d > 0.02) {
      unit.iceImpulseX = clampNum((unit.iceImpulseX || 0) + dx * shove / d, -13, 13);
      unit.iceImpulseZ = clampNum((unit.iceImpulseZ || 0) + dz * shove / d, -13, 13);
    }
  }
}

function decayIceMobStatus(unit, dt) {
  if (unit.iceSlowTimer > 0) unit.iceSlowTimer -= dt;
  if (unit.iceSlickTimer > 0) unit.iceSlickTimer -= dt;
  if (unit.iceImpulseX || unit.iceImpulseZ) {
    const decay = Math.max(0, 1 - 4.8 * dt);
    unit.iceImpulseX = Math.abs(unit.iceImpulseX) > 0.02 ? unit.iceImpulseX * decay : 0;
    unit.iceImpulseZ = Math.abs(unit.iceImpulseZ) > 0.02 ? unit.iceImpulseZ * decay : 0;
  }
}

function resetIceMobStatus(unit) {
  unit.iceSlowTimer = unit.iceSlickTimer = unit.iceImpulseX = unit.iceImpulseZ = 0;
}

const iceWarningGeo = new THREE.RingGeometry(0.86, 1, 36).rotateX(-Math.PI / 2);
const iceLaneGeo = new THREE.BoxGeometry(1, 1, 1);
const icePatchGeo = new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2);
const iceMobEffects = [];
const iceEffectSpare = [];
const icePatches = [];
const icePatchSpare = [];

function placeIceMobEffect(geometry, x, y, z, sx, sy, sz, angle, color, opacity, duration, owner, previous) {
  const reuse = previous && previous.owner === owner;
  if (!reuse && iceMobEffects.length >= 72) return null;
  let effect = reuse ? previous : iceEffectSpare.pop();
  if (!effect) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    }));
    mesh.renderOrder = 5;
    scene.add(mesh);
    effect = { mesh };
  }
  const mesh = effect.mesh;
  mesh.geometry = geometry;
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.rotation.y = angle;
  mesh.material.color.setHex(color);
  mesh.material.opacity = opacity;
  mesh.visible = true;
  effect.life = duration;
  effect.opacity = opacity;
  effect.owner = owner;
  if (!reuse) iceMobEffects.push(effect);
  return effect;
}

function iceMobWarning(x, y, z, radius, duration) {
  placeIceMobEffect(iceWarningGeo, x, y + 0.08, z, radius, 1, radius, 0, 0x74eeff, 0.85, duration);
}

function showIceMobLane(enemy, yaw, length, width, duration) {
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  let reach = length;
  for (let d = 0.6; d < length; d += 0.6) {
    if (isArenaBarrierAt(enemy.x + dx * d, enemy.y + 0.5, enemy.z + dz * d)) {
      reach = d;
      break;
    }
  }
  const x = enemy.x + dx * reach * 0.5;
  const z = enemy.z + dz * reach * 0.5;
  const floor = enemy.groundY ?? getGroundHeightAt(enemy.x, enemy.y, enemy.z);
  enemy.iceLaneEffect = placeIceMobEffect(
    iceLaneGeo, x, floor + 0.08, z, width, 0.03, reach, yaw, 0x62e5ff, 0.42, duration, enemy, enemy.iceLaneEffect
  );
}

function clearIceMobAim(enemy) {
  const effect = enemy.iceLaneEffect;
  if (effect?.owner === enemy) {
    effect.mesh.visible = false;
    effect.life = 0;
  }
}

function spawnIceMobBolt(enemy, x, y, z, targetX, targetY, targetZ, damage, speed, slow = 1.5) {
  if (state.projectiles.length >= 230) return;
  const dx = targetX - x, dy = targetY - y, dz = targetZ - z;
  const d = Math.hypot(dx, dy, dz);
  if (d < 0.001) return;
  const k = speed / d;
  state.projectiles.push({
    x, y, z, vx: dx * k, vy: dy * k, vz: dz * k,
    isHostile: 1, lifetime: 2.3, iceSource: enemy, damage, slow
  });
}

function stepIceMobBolt(projectile, dt, units) {
  projectile.y += projectile.vy * dt;
  if (projectile.y < state.lavaY || isArenaBarrierAt(projectile.x, projectile.y, projectile.z) ||
      getGroundHeightAt(projectile.x, projectile.y, projectile.z) > projectile.y + 0.08) return true;
  if (Math.random() < 0.35) spawnSparkBurst(projectile.x, projectile.y, projectile.z, 1, 'steam');
  for (const unit of units) {
    if (Math.abs(projectile.y - unit.y - 0.8) < 0.85 &&
        (projectile.x - unit.x) ** 2 + (projectile.z - unit.z) ** 2 < 0.72 ** 2) {
      iceMobHit(projectile.iceSource, unit, projectile.damage, projectile.slow || 1.5);
      if (projectile.slow) unit.iceSlowTimer = Math.max(unit.iceSlowTimer || 0, projectile.slow);
      spawnWaveRingEffect(projectile.x, projectile.y, projectile.z, 0.55, 0x86f0ff);
      spawnSparkBurst(projectile.x, projectile.y, projectile.z, 6, 'steam');
      return true;
    }
  }
  return false;
}

// Напольные зоны: 'frost' (шлейф стужи — замедляет) и 'slick' (полоса гололёда — сильное скольжение)
function spawnIcePatch(x, y, z, radius, duration, kind = 'frost') {
  if (icePatches.length >= 42) return;
  const ground = getGroundHeightAt(x, y + 0.3, z);
  if (ground < state.lavaY + 0.15 || Math.abs(ground - y) > 2.2) return;
  let patch = icePatchSpare.pop();
  if (!patch) {
    const mesh = new THREE.Mesh(icePatchGeo, new THREE.MeshBasicMaterial({
      color: 0x88eeff, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2
    }));
    mesh.renderOrder = 4;
    patch = { mesh };
    scene.add(mesh);
  }
  patch.kind = kind;
  patch.mesh.position.set(x, ground + 0.045, z);
  patch.mesh.scale.set(radius, 1, radius);
  patch.mesh.material.color.setHex(kind === 'slick' ? 0xb4f6ff : 0x62d8ff);
  patch.mesh.material.opacity = kind === 'slick' ? 0.56 : 0.45;
  patch.mesh.visible = true;
  patch.life = duration;
  patch.maxOpacity = kind === 'slick' ? 0.56 : 0.45;
  patch.radiusSq = radius * radius;
  patch.tick = 0.18;
  icePatches.push(patch);
}

function updateIceMobEffects(dt) {
  for (let i = iceMobEffects.length - 1; i >= 0; i--) {
    const effect = iceMobEffects[i];
    effect.life -= dt;
    if (effect.life <= 0) {
      effect.mesh.visible = false;
      effect.owner = null;
      iceEffectSpare.push(effect);
      iceMobEffects[i] = iceMobEffects[iceMobEffects.length - 1];
      iceMobEffects.pop();
    } else {
      effect.mesh.material.opacity = effect.opacity * Math.min(1, effect.life * 12);
    }
  }

  const units = icePatches.length ? getLivingPlayers() : null;
  for (let i = icePatches.length - 1; i >= 0; i--) {
    const patch = icePatches[i];
    patch.life -= dt;
    if (patch.life <= 0 || patch.mesh.position.y < state.lavaY) {
      patch.mesh.visible = false;
      icePatchSpare.push(patch);
      icePatches[i] = icePatches[icePatches.length - 1];
      icePatches.pop();
      continue;
    }
    patch.mesh.material.opacity = Math.min(patch.maxOpacity, patch.life * 0.7);
    patch.tick -= dt;
    if (patch.tick > 0) continue;
    patch.tick += 0.18;
    const { x, y, z } = patch.mesh.position;
    for (const unit of units) {
      if (Math.abs(unit.y - y) < 0.85 && (unit.x - x) ** 2 + (unit.z - z) ** 2 < patch.radiusSq) {
        if (patch.kind === 'slick') {
          unit.iceSlickTimer = Math.max(unit.iceSlickTimer || 0, 0.75);
          unit.iceSlowTimer = Math.max(unit.iceSlowTimer || 0, 0.45);
        } else {
          unit.iceSlowTimer = Math.max(unit.iceSlowTimer || 0, 0.9);
          if (unit === state.player) state.chillTimer = Math.max(state.chillTimer || 0, 0.9);
        }
      }
    }
  }
}

function clearIceMobEffects() {
  for (const effect of iceMobEffects) {
    effect.mesh.visible = false;
    effect.owner = null;
    iceEffectSpare.push(effect);
  }
  iceMobEffects.length = 0;
  for (const patch of icePatches) {
    patch.mesh.visible = false;
    icePatchSpare.push(patch);
  }
  icePatches.length = 0;
}
