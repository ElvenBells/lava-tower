const VOID_MOBS = { s: VOID_MOTH, t: VOID_JELLY, l: VOID_LEAPER, r: VOID_EYE };

function voidMobHit(enemy, unit, damage) {
  const hp = unit.hp;
  damagePlayerUnit(unit, damage * (enemy.damageMultiplier || 1) * (enemy.blindTimer > 0 ? 0.5 : 1));
  return unit.hp < hp;
}

function voidMobPulse(enemy, x, y, z, radius, damage, {
  pull = 0, shove = 0, slow = 0, shade = 0, lift = 0, vertical = 2.1
} = {}) {
  for (const unit of getLivingPlayers()) {
    const dx = unit.x - x, dz = unit.z - z;
    const d = Math.hypot(dx, dz);
    if (!isPlayerUnitAlive(unit) || d > radius || Math.abs(unit.y + 0.5 - y) > vertical ||
        isArenaBarrierAt(x + dx * 0.5, unit.y, z + dz * 0.5)) continue;
    if (damage && !voidMobHit(enemy, unit, damage)) continue;
    if (slow) unit.voidSlowTimer = Math.max(unit.voidSlowTimer || 0, slow);
    if (shade) unit.voidShadeTimer = Math.max(unit.voidShadeTimer || 0, shade);
    if (lift) {
      unit.voidLiftTimer = Math.max(unit.voidLiftTimer || 0, lift);
      if (unit === state.player) unit.vy = Math.max(unit.vy, 1.7);
    }
    const impulse = shove - pull;
    if (impulse && d > 0.02) {
      unit.voidImpulseX = clampNum((unit.voidImpulseX || 0) + dx * impulse / d, -13, 13);
      unit.voidImpulseZ = clampNum((unit.voidImpulseZ || 0) + dz * impulse / d, -13, 13);
    }
  }
}

function decayVoidMobStatus(unit, dt) {
  if (unit.voidSlowTimer > 0) unit.voidSlowTimer -= dt;
  if (unit.voidShadeTimer > 0) unit.voidShadeTimer -= dt;
  if (unit.voidLiftTimer > 0) unit.voidLiftTimer -= dt;
  if (unit.voidImpulseX || unit.voidImpulseZ) {
    const decay = Math.max(0, 1 - 4.8 * dt);
    unit.voidImpulseX = Math.abs(unit.voidImpulseX) > 0.02 ? unit.voidImpulseX * decay : 0;
    unit.voidImpulseZ = Math.abs(unit.voidImpulseZ) > 0.02 ? unit.voidImpulseZ * decay : 0;
  }
}

function resetVoidMobStatus(unit) {
  unit.voidSlowTimer = unit.voidShadeTimer = unit.voidLiftTimer = unit.voidImpulseX = unit.voidImpulseZ = 0;
}

function tryVoidMobBlink(enemy, x, z, height) {
  if (Math.hypot(x, z) > TOWER_FLOOR_RADIUS - 1) return false;
  const floor = enemy.groundY > state.lavaY + 0.25 ? enemy.groundY : enemy.anchorY ?? enemy.y;
  const top = getGroundHeightAt(x, floor + 1.15, z);
  if (top <= state.lavaY + 0.25 || Math.abs(top - floor) > 1.9 || isArenaBarrierAt(x, top + height, z)) return false;
  spawnWaveRingEffect(enemy.x, enemy.y, enemy.z, 0.65, 0xbe76ff);
  enemy.x = x;
  enemy.y = top + height;
  enemy.z = z;
  enemy.groundY = top;
  spawnWaveRingEffect(x, enemy.y, z, 0.65, 0xe2abff);
  return true;
}

const voidWarningGeo = new THREE.RingGeometry(0.88, 1, 36).rotateX(-Math.PI / 2);
const voidBeamGeo = new THREE.BoxGeometry(1, 1, 1);
const voidMobEffects = [];
const voidEffectSpare = [];

function placeVoidMobEffect(geometry, x, y, z, sx, sy, sz, angle, color, opacity, duration, owner, previous) {
  const reuse = previous && previous.owner === owner;
  if (!reuse && voidMobEffects.length >= 72) return null;
  let effect = reuse ? previous : voidEffectSpare.pop();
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
  if (!reuse) voidMobEffects.push(effect);
  return effect;
}

function voidMobWarning(x, y, z, radius, duration) {
  placeVoidMobEffect(voidWarningGeo, x, y + 0.075, z, radius, 1, radius, 0, 0xc066ff, 0.86, duration);
}

function voidMobBeamReach(enemy, ux, uz, length) {
  for (let d = 0.45; d < length; d += 0.45) {
    if (isArenaBarrierAt(enemy.x + ux * d, enemy.y, enemy.z + uz * d)) return d;
  }
  return length;
}

function showVoidMobBeam(enemy, yaw, length, width, duration, charged = false) {
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  const reach = voidMobBeamReach(enemy, dx, dz, length);
  const x = enemy.x + dx * reach * 0.5, z = enemy.z + dz * reach * 0.5;
  const floor = enemy.groundY ?? getGroundHeightAt(enemy.x, enemy.y, enemy.z);
  enemy.voidBeamFloor = placeVoidMobEffect(voidBeamGeo, x, floor + 0.09, z, width, 0.025, reach, yaw,
    0x9027f2, charged ? 0.48 : 0.30, duration, enemy, enemy.voidBeamFloor);
  enemy.voidBeamRay = placeVoidMobEffect(voidBeamGeo, x, enemy.y + 0.15, z, charged ? width * 0.58 : 0.065,
    charged ? 0.26 : 0.055, reach, yaw, charged ? 0xf1c3ff : 0xd48bff, charged ? 0.96 : 0.78,
    duration, enemy, enemy.voidBeamRay);
}

function clearVoidMobAim(enemy) {
  for (const effect of [enemy.voidBeamFloor, enemy.voidBeamRay]) {
    if (effect?.owner === enemy) {
      effect.mesh.visible = false;
      effect.life = 0;
    }
  }
}

function voidMobBeam(enemy, yaw, length, width, damage) {
  const ux = Math.sin(yaw), uz = Math.cos(yaw);
  const reach = voidMobBeamReach(enemy, ux, uz, length);
  for (const unit of getLivingPlayers()) {
    const dx = unit.x - enemy.x, dz = unit.z - enemy.z;
    const forward = dx * ux + dz * uz;
    const across = Math.abs(dx * uz - dz * ux);
    if (forward > 0 && forward < reach && across < width * 0.5 &&
        Math.abs(unit.y + 0.8 - enemy.y) < 1.35) voidMobHit(enemy, unit, damage);
  }
}

function spawnVoidMobBolt(enemy, x, y, z, targetX, targetY, targetZ, damage, speed) {
  if (state.projectiles.length >= 230) return;
  const dx = targetX - x, dy = targetY - y, dz = targetZ - z;
  const d = Math.hypot(dx, dy, dz);
  if (d < 0.001) return;
  const k = speed / d;
  state.projectiles.push({ x, y, z, vx: dx * k, vy: dy * k, vz: dz * k,
    isHostile: 1, lifetime: 2.2, voidSource: enemy, damage });
}

function stepVoidMobBolt(projectile, dt, units) {
  projectile.y += projectile.vy * dt;
  if (projectile.y < state.lavaY || isArenaBarrierAt(projectile.x, projectile.y, projectile.z) ||
      getGroundHeightAt(projectile.x, projectile.y, projectile.z) > projectile.y + 0.08) return true;
  for (const unit of units) {
    if (Math.abs(projectile.y - unit.y - 0.8) < 0.8 &&
        (projectile.x - unit.x) ** 2 + (projectile.z - unit.z) ** 2 < 0.68 ** 2) {
      voidMobHit(projectile.voidSource, unit, projectile.damage);
      spawnWaveRingEffect(projectile.x, projectile.y, projectile.z, 0.5, 0xd68aff);
      return true;
    }
  }
  return false;
}

function updateVoidMobEffects(dt) {
  for (let i = voidMobEffects.length - 1; i >= 0; i--) {
    const effect = voidMobEffects[i];
    effect.life -= dt;
    if (effect.life <= 0) {
      effect.mesh.visible = false;
      effect.owner = null;
      voidEffectSpare.push(effect);
      voidMobEffects[i] = voidMobEffects[voidMobEffects.length - 1];
      voidMobEffects.pop();
    } else {
      effect.mesh.material.opacity = effect.opacity * Math.min(1, effect.life * 13);
    }
  }
}

function clearVoidMobEffects() {
  for (const effect of voidMobEffects) {
    effect.mesh.visible = false;
    effect.owner = null;
    voidEffectSpare.push(effect);
  }
  voidMobEffects.length = 0;
  getById('vignette').classList.remove('void-dim');
}
